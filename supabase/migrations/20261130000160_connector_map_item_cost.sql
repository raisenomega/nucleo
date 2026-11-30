-- CONNECTOR HUB · R3e fix — costo REAL de los ítems. Se mapeaba unit_cost=UnitPrice (precio de VENTA) y avg_cost
-- quedaba en 0 → el valor de inventario (stock × avg_cost) daba 0. QuickBooks trae PurchaseCost = costo real.
-- Fix: unit_cost y avg_cost = PurchaseCost; stock = QtyOnHand. Los ítems Service (sin stock/costo) quedan en 0
-- honestamente (son servicios, no inventario). (1) corrige los YA importados; (2) arregla connector_map_run.

begin;

-- (1) Corregir ítems ya importados: costo real de QuickBooks (PurchaseCost) en unit_cost y avg_cost.
update public.inventory_items ii set
  unit_cost = coalesce((ci.payload->>'PurchaseCost')::numeric, 0),
  avg_cost = coalesce((ci.payload->>'PurchaseCost')::numeric, 0),
  updated_at = now()
from public.connector_record_map m
join public.connector_import ci
  on ci.tenant_id=m.tenant_id and ci.connector_key=m.connector_key and ci.entity_type=m.entity_type and ci.external_id=m.external_id
where m.target_table='inventory_items' and m.target_id=ii.id and m.connector_key='quickbooks';

-- (2) connector_map_run: ítems usan PurchaseCost (costo) para unit_cost Y avg_cost; stock=QtyOnHand.
create or replace function public.connector_map_run(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _r record; _p jsonb; _tid uuid; _cid uuid; _em text; _nm text;
        _nc int := 0; _ni int := 0; _nv int := 0;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;

  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='Customer' loop
    _p := _r.payload; _tid := null;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='Customer' and external_id=_r.external_id) then continue; end if;
    _em := nullif(trim(coalesce(_p->'PrimaryEmailAddr'->>'Address','')),'');
    insert into public.customer_profiles(tenant_id, full_name, display_name, company_name, email, phone, source, customer_type)
      values(_t, coalesce(nullif(_p->>'DisplayName',''), nullif(_p->>'CompanyName',''), 'QuickBooks '||_r.external_id),
        _p->>'DisplayName', _p->>'CompanyName', _em, _p->'PrimaryPhone'->>'FreeFormNumber',
        'import', case when coalesce(_p->>'CompanyName','')<>'' then 'business' else 'individual' end)
      on conflict do nothing returning id into _tid;
    if _tid is null and _em is not null then
      select id into _tid from public.customer_profiles where tenant_id=_t and user_id is null and lower(trim(email))=lower(_em) limit 1;
    end if;
    if _tid is not null then
      insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
        values(_t, p_key, 'Customer', _r.external_id, 'customer_profiles', _tid) on conflict do nothing;
      _nc := _nc + 1;
    end if;
  end loop;

  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='Item' loop
    _p := _r.payload; _tid := null;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='Item' and external_id=_r.external_id) then continue; end if;
    _nm := coalesce(nullif(_p->>'Name',''),'QuickBooks '||_r.external_id);
    insert into public.inventory_items(tenant_id, name, sku, unit_cost, avg_cost, stock, notes)
      values(_t, _nm, nullif(_p->>'Sku',''), coalesce((_p->>'PurchaseCost')::numeric,0), coalesce((_p->>'PurchaseCost')::numeric,0),
        coalesce((_p->>'QtyOnHand')::numeric,0), _p->>'Description')
      on conflict do nothing returning id into _tid;
    if _tid is null then
      select id into _tid from public.inventory_items where tenant_id=_t and name=_nm limit 1;
      if _tid is null and nullif(_p->>'Sku','') is not null then
        select id into _tid from public.inventory_items where tenant_id=_t and sku=(_p->>'Sku') limit 1;
      end if;
    end if;
    if _tid is not null then
      insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
        values(_t, p_key, 'Item', _r.external_id, 'inventory_items', _tid) on conflict do nothing;
      _ni := _ni + 1;
    end if;
  end loop;

  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='Invoice' loop
    _p := _r.payload; _tid := null;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='Invoice' and external_id=_r.external_id) then continue; end if;
    select target_id into _cid from public.connector_record_map
      where tenant_id=_t and connector_key=p_key and entity_type='Customer' and external_id=(_p->'CustomerRef'->>'value');
    _nm := 'QB-'||coalesce(nullif(_p->>'DocNumber',''), _r.external_id);
    insert into public.invoices(tenant_id, invoice_number, client_name, customer_id, subtotal, total, balance, amount_paid, due_date, status, created_by)
      values(_t, _nm, coalesce(_p->'CustomerRef'->>'name','QuickBooks'), _cid,
        coalesce((_p->>'TotalAmt')::numeric,0), coalesce((_p->>'TotalAmt')::numeric,0), coalesce((_p->>'Balance')::numeric,0),
        coalesce((_p->>'TotalAmt')::numeric,0)-coalesce((_p->>'Balance')::numeric,0), nullif(_p->>'DueDate','')::date,
        case when coalesce((_p->>'Balance')::numeric,0)=0 then 'paid'
             when coalesce((_p->>'Balance')::numeric,0) < coalesce((_p->>'TotalAmt')::numeric,0) then 'partially_paid'
             else 'sent' end, coalesce(auth.uid(), _t))
      on conflict do nothing returning id into _tid;
    if _tid is null then select id into _tid from public.invoices where tenant_id=_t and invoice_number=_nm limit 1; end if;
    if _tid is not null then
      insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
        values(_t, p_key, 'Invoice', _r.external_id, 'invoices', _tid) on conflict do nothing;
      _nv := _nv + 1;
    end if;
  end loop;

  return jsonb_build_object('customers', _nc, 'items', _ni, 'invoices', _nv);
end $function$;

commit;
