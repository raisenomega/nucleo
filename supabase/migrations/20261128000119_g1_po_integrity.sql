-- ============================================================================
-- G1-7 · PURCHASE ORDER INTEGRITY (FORTRESS) — MODO QUIRÚRGICO, FIX DE RAÍZ.
--
-- Defecto (verificado en prod, read-only, 2026-11-28):
--   · supabase-purchase-orders.repository.ts:create() computa total_cost en el CLIENTE
--     (Σ quantity*unit_cost) y lo inserta → un cliente puede mentir el total.
--   · Escribe en 2 statements NO atómicos (header, luego items) → si el 2º falla,
--     queda un header HUÉRFANO con un total sin líneas.
--
-- Contexto verificado (no romper nada):
--   · Tablas inventory_purchase_orders / inventory_purchase_order_items.
--   · total_cost numeric default 0 (nullable); tenant_id default current_tenant().
--   · RLS ya aísla: po_all/poi_all = (tenant_id=current_tenant() AND is_ceo_or_above());
--     po_select/poi_select = tenant_id=current_tenant(). → cross-tenant NO es el hueco aquí.
--   · Único trigger previo: trg_po_updated (set_updated_at). items sin triggers.
--   · No existe RPC create_purchase_order (seguro crearlo).
--
-- RAÍZ:
--   (A) _po_item_sync_total: al cambiar items, empuja total_cost = Σ(qty*unit_cost) al header.
--   (B) _po_pin_total: al escribir el header, FIJA total_cost desde items (ignora el del cliente).
--       En INSERT (sin items aún) → 0; items posteriores lo corrigen vía (A).
--       Juntos: total_cost ≡ Σ(items), imposible de falsear por cualquier ruta/tenant.
--   (C) create_purchase_order: RPC transaccional. SECURITY INVOKER → la RLS existente
--       sigue exigiendo tenant + is_ceo_or_above (misma autorización que el insert directo).
--       Inserta header+items en UNA transacción → sin huérfanos; valida líneas (qty>0, costo>=0).
--
-- Idempotente. El dueño aplica (write a prod bloqueado para Claude).
-- ============================================================================

-- ── helper: total_cost = Σ(quantity*unit_cost) de la orden ───────────────────
create or replace function public._po_set_total(p_oid uuid)
 returns void language plpgsql
 set search_path to 'public'
as $function$
declare _t numeric;
begin
  select coalesce(sum(quantity*unit_cost), 0) into _t
  from inventory_purchase_order_items where order_id = p_oid;
  update inventory_purchase_orders
  set total_cost = _t
  where id = p_oid and total_cost is distinct from _t;  -- sin churn si no cambió
end $function$;

-- ── (A) items cambian → empuja el total al header ────────────────────────────
create or replace function public._po_item_sync_total()
 returns trigger language plpgsql
 set search_path to 'public'
as $function$
begin
  -- si un UPDATE movió el ítem a otra orden, recomputa también la vieja
  if tg_op = 'UPDATE' and new.order_id is distinct from old.order_id then
    perform public._po_set_total(old.order_id);
  end if;
  perform public._po_set_total(coalesce(new.order_id, old.order_id));
  return null;
end $function$;

-- ── (B) header escrito → fija el total desde items (bloquea total_cost mentido)
create or replace function public._po_pin_total()
 returns trigger language plpgsql
 set search_path to 'public'
as $function$
declare _t numeric;
begin
  select coalesce(sum(quantity*unit_cost), 0) into _t
  from inventory_purchase_order_items where order_id = new.id;
  new.total_cost := _t;  -- INSERT sin items → 0; (A) lo corrige al llegar los items
  return new;
end $function$;

drop trigger if exists trg_poi_sync_total on public.inventory_purchase_order_items;
create trigger trg_poi_sync_total
  after insert or update or delete on public.inventory_purchase_order_items
  for each row execute function public._po_item_sync_total();

drop trigger if exists trg_po_pin_total on public.inventory_purchase_orders;
create trigger trg_po_pin_total
  before insert or update on public.inventory_purchase_orders
  for each row execute function public._po_pin_total();

-- ── (C) RPC transaccional (SECURITY INVOKER: conserva la RLS tenant + CEO) ───
create or replace function public.create_purchase_order(
  p_supplier_id uuid, p_warehouse_id uuid, p_expected_at timestamptz,
  p_notes text, p_mark_ordered boolean, p_lines jsonb
) returns uuid language plpgsql
 set search_path to 'public'
as $function$
declare _id uuid; _ln jsonb;
begin
  if p_lines is null or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) = 0 then
    raise exception 'La orden de compra requiere al menos una línea' using errcode = '22023';
  end if;
  for _ln in select value from jsonb_array_elements(p_lines) loop
    if not ((_ln ? 'item_id') and (_ln ? 'quantity') and (_ln ? 'unit_cost')) then
      raise exception 'Línea inválida: item_id/quantity/unit_cost requeridos' using errcode = '22023';
    end if;
    if coalesce((_ln->>'quantity')::numeric, 0) <= 0 or coalesce((_ln->>'unit_cost')::numeric, 0) < 0 then
      raise exception 'quantity debe ser > 0 y unit_cost >= 0' using errcode = '22023';
    end if;
  end loop;
  -- header: total_cost lo fija el trigger (B); autorización tenant+CEO la impone la RLS
  insert into inventory_purchase_orders(supplier_id, warehouse_id, status, ordered_at, expected_at, notes)
  values (p_supplier_id, p_warehouse_id,
          case when p_mark_ordered then 'ordered' else 'draft' end,
          case when p_mark_ordered then now() else null end,
          p_expected_at, p_notes)
  returning id into _id;
  insert into inventory_purchase_order_items(order_id, item_id, quantity, unit_cost)
  select _id, (v->>'item_id')::uuid, (v->>'quantity')::int, (v->>'unit_cost')::numeric
  from jsonb_array_elements(p_lines) v;
  return _id;
end $function$;

revoke all on function public.create_purchase_order(uuid,uuid,timestamptz,text,boolean,jsonb) from public, anon;
grant execute on function public.create_purchase_order(uuid,uuid,timestamptz,text,boolean,jsonb) to authenticated;

-- VERIFICACIÓN (tras aplicar):
--   -- (a) insert header directo con total_cost=999 sin items → queda 0 (trigger B)
--   -- (b) create_purchase_order([{item,qty:2,unit_cost:100}]) → total_cost=200, 1 header + 1 item (atómico)
--   -- (c) update directo header set total_cost=999 → se revierte a Σ(items) (trigger B)
--   -- (d) borrar/editar un item → total_cost se recalcula solo (trigger A)
--   -- (e) create_purchase_order([]) o qty<=0 → error 22023, nada insertado
