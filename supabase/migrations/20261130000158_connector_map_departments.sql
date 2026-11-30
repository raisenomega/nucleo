-- CONNECTOR HUB · R3e — MAPEO del respaldo a los DEPARTAMENTOS de núcleo + PROCEDENCIA. Lee connector_import (snapshot
-- crudo) y reparte el dato REAL: Customer→customer_profiles, Item→inventory_items, Invoice→invoices (header con items
-- jsonb, evitando columnas GENERATED de *_line_items). Idempotente + procedencia vía connector_record_map
-- (external_id ↔ registro de núcleo). source='import' (CHECK no permite 'quickbooks'); la marca "vino de QuickBooks"
-- vive en connector_record_map. CEO lo corre; los agentes pueden citar el origen (connector_record_origin).

begin;

create table if not exists public.connector_record_map (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  connector_key text not null,
  entity_type text not null,
  external_id text not null,
  target_table text not null,
  target_id uuid not null,
  mapped_at timestamptz not null default now(),
  primary key (tenant_id, connector_key, entity_type, external_id)
);
alter table public.connector_record_map enable row level security;
drop policy if exists crm_read_own on public.connector_record_map;
create policy crm_read_own on public.connector_record_map for select using (tenant_id = public.current_tenant());
create index if not exists crm_by_target on public.connector_record_map(tenant_id, target_table, target_id);

-- Reparte el respaldo a los departamentos (idempotente). Devuelve cuántos creó por entidad.
create or replace function public.connector_map_run(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _r record; _p jsonb; _tid uuid; _cid uuid; _nc int := 0; _ni int := 0; _nv int := 0;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;

  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='Customer' loop
    _p := _r.payload;
    select target_id into _tid from public.connector_record_map
      where tenant_id=_t and connector_key=p_key and entity_type='Customer' and external_id=_r.external_id;
    if _tid is null then
      insert into public.customer_profiles(tenant_id, full_name, display_name, company_name, email, phone, source, customer_type)
        values(_t, coalesce(nullif(_p->>'DisplayName',''), nullif(_p->>'CompanyName',''), 'QuickBooks '||_r.external_id),
          _p->>'DisplayName', _p->>'CompanyName', _p->'PrimaryEmailAddr'->>'Address', _p->'PrimaryPhone'->>'FreeFormNumber',
          'import', case when coalesce(_p->>'CompanyName','')<>'' then 'business' else 'individual' end)
        returning id into _tid;
      insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
        values(_t, p_key, 'Customer', _r.external_id, 'customer_profiles', _tid);
      _nc := _nc + 1;
    else
      update public.customer_profiles set full_name=coalesce(nullif(_p->>'DisplayName',''),nullif(_p->>'CompanyName',''),full_name),
        email=_p->'PrimaryEmailAddr'->>'Address', phone=_p->'PrimaryPhone'->>'FreeFormNumber', updated_at=now() where id=_tid;
    end if;
  end loop;

  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='Item' loop
    _p := _r.payload;
    select target_id into _tid from public.connector_record_map
      where tenant_id=_t and connector_key=p_key and entity_type='Item' and external_id=_r.external_id;
    if _tid is null then
      insert into public.inventory_items(tenant_id, name, sku, unit_cost, stock, notes)
        values(_t, coalesce(nullif(_p->>'Name',''),'QuickBooks '||_r.external_id), _p->>'Sku',
          coalesce((_p->>'UnitPrice')::numeric,0), coalesce((_p->>'QtyOnHand')::numeric,0), _p->>'Description')
        returning id into _tid;
      insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
        values(_t, p_key, 'Item', _r.external_id, 'inventory_items', _tid);
      _ni := _ni + 1;
    else
      update public.inventory_items set name=coalesce(nullif(_p->>'Name',''),name),
        unit_cost=coalesce((_p->>'UnitPrice')::numeric,unit_cost), updated_at=now() where id=_tid;
    end if;
  end loop;

  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='Invoice' loop
    _p := _r.payload;
    select target_id into _cid from public.connector_record_map
      where tenant_id=_t and connector_key=p_key and entity_type='Customer' and external_id=(_p->'CustomerRef'->>'value');
    select target_id into _tid from public.connector_record_map
      where tenant_id=_t and connector_key=p_key and entity_type='Invoice' and external_id=_r.external_id;
    if _tid is null then
      insert into public.invoices(tenant_id, invoice_number, client_name, customer_id, subtotal, total, balance, amount_paid, due_date, status, created_by)
        values(_t, _p->>'DocNumber', coalesce(_p->'CustomerRef'->>'name','QuickBooks'), _cid,
          coalesce((_p->>'TotalAmt')::numeric,0), coalesce((_p->>'TotalAmt')::numeric,0), coalesce((_p->>'Balance')::numeric,0),
          coalesce((_p->>'TotalAmt')::numeric,0)-coalesce((_p->>'Balance')::numeric,0), nullif(_p->>'DueDate','')::date,
          case when coalesce((_p->>'Balance')::numeric,0)=0 then 'paid'
               when coalesce((_p->>'Balance')::numeric,0) < coalesce((_p->>'TotalAmt')::numeric,0) then 'partially_paid'
               else 'sent' end, coalesce(auth.uid(), _t))
        returning id into _tid;
      insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
        values(_t, p_key, 'Invoice', _r.external_id, 'invoices', _tid);
      _nv := _nv + 1;
    else
      update public.invoices set total=coalesce((_p->>'TotalAmt')::numeric,total),
        balance=coalesce((_p->>'Balance')::numeric,balance), customer_id=coalesce(_cid,customer_id), updated_at=now() where id=_tid;
    end if;
  end loop;

  return jsonb_build_object('customers', _nc, 'items', _ni, 'invoices', _nv);
end $function$;
revoke all on function public.connector_map_run(text) from public, anon;
grant execute on function public.connector_map_run(text) to authenticated;

-- Procedencia: dado un registro de núcleo, de dónde vino (para que los agentes/UI lo citen).
create or replace function public.connector_record_origin(p_table text, p_id uuid)
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select jsonb_build_object('connector', connector_key, 'entity_type', entity_type, 'external_id', external_id, 'mapped_at', mapped_at)
  from public.connector_record_map where tenant_id = public.current_tenant() and target_table = p_table and target_id = p_id;
$function$;
revoke all on function public.connector_record_origin(text, uuid) from public, anon;
grant execute on function public.connector_record_origin(text, uuid) to authenticated;

-- Resumen del mapeo (para la UI): cuántos de cada entidad ya están repartidos a su departamento.
create or replace function public.connector_map_summary(p_key text)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  return coalesce((select jsonb_object_agg(entity_type, n) from (
    select entity_type, count(*) n from public.connector_record_map
    where tenant_id=public.current_tenant() and connector_key=p_key group by entity_type) x), '{}'::jsonb);
end $function$;
revoke all on function public.connector_map_summary(text) from public, anon;
grant execute on function public.connector_map_summary(text) to authenticated;

commit;
