-- ============================================================================
-- G1 · INVOICE INTEGRITY (FORTRESS C1/C2) — MODO QUIRÚRGICO, FIX DE RAÍZ (solo-BD).
--
-- Defecto (verificado en prod, read-only, 2026-11-27):
--   C1 · invoice.repository.save() inserta subtotal/tax/total que manda el cliente (form).
--   C2 · invoice.repository.setStatus() hace UPDATE directo de status → un 'paid' directo dispara
--        _gl_post_invoice (asienta ingreso) + _invoice_stock_on_status (descuenta stock) SIN cobro real.
--   Corre con el JWT del staff → arreglar el TS sería parche (PostgREST acepta el POST directo).
--
-- Contexto verificado (no romper nada):
--   · 728 facturas; solo 27 traen items (26 forma-billing con line_total, 1 forma-orden name/qty/price).
--     Las otras 701 guardan el total directo (seed/órdenes) = patrón legítimo.
--   · _invoice_set_balance solo hace balance=total-amount_paid (NO recalcula totales).
--   · confirm_invoice_payment / record_invoice_payment / generate_invoice_from_lead = SECURITY DEFINER
--     → corren como OWNER (current_user<>'authenticated') → el candado NO las toca.
--   · La UI: solo setStatus('cancelled') + confirmPayment(RPC). InvoiceForm crea draft/sent; PlansTab 'sent'.
--     → nunca inserta/pasa a 'paid' directo → el candado no rompe ningún flujo legítimo.
--   · Fórmula canónica (InvoiceItemsEditor:8 y generate_invoice_from_lead):
--        line_total = qty*unit_price*(1-discount_pct/100)*(1+tax_pct/100); subtotal=Σpre-tax; tax=total-subtotal.
--
-- RAÍZ:
--   (1) _invoice_recompute_totals: recomputa subtotal/tax/total y los line_total SOLO cuando la factura
--       trae items FORMA-BILLING y se tocó items o algún total. Deja intactas las de total-directo (items
--       vacío) y las de otra forma (orden). Idempotente para datos honestos → no corrompe las 26 existentes.
--   (2) _invoice_status_paylock: el rol 'authenticated'/'anon' NO puede insertar/pasar a paid/partially_paid
--       ni tocar amount_paid/balance. El cobro SOLO por las RPC DEFINER. draft/sent/overdue/cancelled OK.
--
-- Idempotente. El dueño aplica (write a prod bloqueado para Claude).
-- ============================================================================

-- ── (1) RECÁLCULO AUTORITATIVO DE TOTALES ───────────────────────────────────────────────────
create or replace function public._invoice_recompute_totals()
 returns trigger language plpgsql
 set search_path to 'public'
as $function$
declare _it jsonb; _q numeric; _u numeric; _d numeric; _tx numeric;
        _lsub numeric; _ltot numeric; _sub numeric := 0; _tot numeric := 0; _ni jsonb := '[]'::jsonb;
begin
  -- No recomputar si el UPDATE no tocó items NI totales (p.ej. cambio de status) → cero churn en históricas.
  if tg_op = 'UPDATE'
     and new.items    is not distinct from old.items
     and new.total    is not distinct from old.total
     and new.subtotal is not distinct from old.subtotal
     and new.tax      is not distinct from old.tax then
    return new;
  end if;
  -- Solo forma-billing con items. Deja intactas: total-directo (items vacío/null) y otras formas (orden).
  if jsonb_typeof(new.items) is distinct from 'array'
     or jsonb_array_length(coalesce(new.items,'[]'::jsonb)) = 0 then
    return new;
  end if;
  if exists (select 1 from jsonb_array_elements(new.items) e where not ((e ? 'quantity') and (e ? 'unit_price'))) then
    return new;
  end if;
  -- Recompute per-line (autoritativo, ignora line_total/subtotal/tax/total del cliente).
  for _it in select value from jsonb_array_elements(new.items) loop
    _q  := coalesce((_it->>'quantity')::numeric, 0);
    _u  := coalesce((_it->>'unit_price')::numeric, 0);
    _d  := coalesce((_it->>'discount_pct')::numeric, 0);
    _tx := coalesce((_it->>'tax_pct')::numeric, 0);
    _lsub := round(_q*_u*(1 - _d/100.0), 2);
    _ltot := round(_q*_u*(1 - _d/100.0)*(1 + _tx/100.0), 2);
    _sub := _sub + _lsub;
    _tot := _tot + _ltot;
    _ni := _ni || jsonb_build_object(
      'description', _it->>'description', 'quantity', _q, 'unit_price', _u,
      'tax_pct', _tx, 'discount_pct', _d, 'line_total', _ltot,
      'product_id', _it->'product_id', 'sku', _it->'sku');
  end loop;
  new.items    := _ni;
  new.subtotal := round(_sub, 2);
  new.total    := round(_tot, 2);
  new.tax      := round(_tot - _sub, 2);
  return new;
end $function$;

-- ── (2) CANDADO DE COBRO/ESTADO ─────────────────────────────────────────────────────────────
create or replace function public._invoice_status_paylock()
 returns trigger language plpgsql
 set search_path to 'public'
as $function$
begin
  -- Solo aplica al acceso directo del cliente (PostgREST = 'authenticated'/'anon').
  -- Las RPC de cobro son SECURITY DEFINER → corren como OWNER → pasan.
  if current_user not in ('authenticated','anon') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.status in ('paid','partially_paid') or coalesce(new.amount_paid,0) <> 0 then
      raise exception 'Una factura no puede crearse como pagada: el cobro va por confirm_invoice_payment' using errcode='42501';
    end if;
  elsif tg_op = 'UPDATE' then
    if (new.status is distinct from old.status and new.status in ('paid','partially_paid'))
       or new.amount_paid is distinct from old.amount_paid
       or new.balance     is distinct from old.balance then
      raise exception 'El cobro/estado-pagado de una factura solo cambia vía confirm_invoice_payment' using errcode='42501';
    end if;
  end if;
  return new;
end $function$;

-- ── Triggers. Nombres que ordenan ANTES de trg_invoice_balance (alfabético) para que balance use el total recomputado.
drop trigger if exists trg_invoice_aa_recompute on public.invoices;
create trigger trg_invoice_aa_recompute before insert or update on public.invoices
  for each row execute function public._invoice_recompute_totals();

drop trigger if exists trg_invoice_ab_paylock on public.invoices;
create trigger trg_invoice_ab_paylock before insert or update on public.invoices
  for each row execute function public._invoice_status_paylock();

-- VERIFICACIÓN (tras aplicar):
--   -- (a) insert con total mentido en forma-billing → se corrige solo:
--   --     insert items=[{quantity:2,unit_price:100,tax_pct:0,discount_pct:0,line_total:1}], total=1 → total=200
--   -- (b) setStatus directo a 'paid' (como authenticated) → error 42501
--   -- (c) cancelar (draft/sent→cancelled) → OK ; confirm_invoice_payment (RPC) → OK (pasa, corre como owner)
--   -- (d) las 701 de items vacío y la de forma-orden → NO se tocan (total intacto)
