-- CONNECTOR HUB · ENDURECIMIENTO POST-AUDITORÍA (modo caza, 5 ejes) — cierra los hallazgos de MOTOR del gate Intuit.
-- Todo idempotente/re-ejecutable. El dinero por cliente ya cuadra al centavo; esto cierra aislamiento, robustez,
-- borrado de datos (Intuit delete-on-request), fuga de PII intra-tenant y clasificación de IVU en el Libro Mayor.

begin;

-- ════════════════════════════════════════════════════════════════════════════════════════════════
-- A) [ALTO · aislamiento] connector_post_payments: FALTABA filtrar por tenant → iteraba mapeos de TODOS
--    los tenants (lo salvaba solo la guarda de record_invoice_payment; en multi-tenant rompía la feature).
--    Fix: `and m.tenant_id = _t` en el loop.
-- ════════════════════════════════════════════════════════════════════════════════════════════════
create or replace function public.connector_post_payments(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _r record; _collected numeric; _n int := 0; _sum numeric := 0;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  for _r in
    select i.id as inv_id, i.amount_paid, i.total, i.status,
      (coalesce((ci.payload->>'TotalAmt')::numeric,0) - coalesce((ci.payload->>'Balance')::numeric,0)) as qb_collected
    from public.connector_record_map m
    join public.invoices i on i.id = m.target_id
    join public.connector_import ci on ci.tenant_id=m.tenant_id and ci.connector_key=m.connector_key and ci.entity_type='Invoice' and ci.external_id=m.external_id
    where m.target_table='invoices' and m.connector_key=p_key and m.tenant_id = _t
  loop
    if _r.status in ('paid','cancelled') then continue; end if;
    _collected := round(least(_r.qb_collected, _r.total) - _r.amount_paid, 2);
    if _collected > 0.01 then
      perform public.record_invoice_payment(jsonb_build_object('invoice_id', _r.inv_id, 'amount', _collected));
      _n := _n + 1; _sum := _sum + _collected;
    end if;
  end loop;
  return jsonb_build_object('payments', _n, 'collected', round(_sum,2));
end $function$;
revoke all on function public.connector_post_payments(text) from public, anon;
grant execute on function public.connector_post_payments(text) to authenticated;

-- ════════════════════════════════════════════════════════════════════════════════════════════════
-- B) [IVU split + dedupe-guard] connector_map_run:
--    · Facturas: tax = TxnTaxDetail.TotalTax, subtotal = TotalAmt - TotalTax (antes tax=0 → GL inflaba ingreso).
--    · Clientes: el enlace-por-email SOLO fusiona con un perfil que también sea source='import'
--      (nunca mezcla data de QuickBooks dentro de un cliente de ruta/web ni de otro origen).
--    Reparto sigue insert-idempotente (actualizar campos tras edición en QB = decisión de diseño, diferida).
-- ════════════════════════════════════════════════════════════════════════════════════════════════
create or replace function public.connector_map_run(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _r record; _p jsonb; _tid uuid; _cid uuid; _em text; _nm text;
        _tot numeric; _tax numeric; _nc int := 0; _ni int := 0; _nv int := 0;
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
      -- D1: solo enlazar a un perfil también de origen conector/import (evita fusionar clientes distintos o no-QB)
      select id into _tid from public.customer_profiles where tenant_id=_t and user_id is null and source='import' and lower(trim(email))=lower(_em) limit 1;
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
    _tot := coalesce((_p->>'TotalAmt')::numeric,0);
    _tax := coalesce((_p->'TxnTaxDetail'->>'TotalTax')::numeric,0);
    select target_id into _cid from public.connector_record_map
      where tenant_id=_t and connector_key=p_key and entity_type='Customer' and external_id=(_p->'CustomerRef'->>'value');
    _nm := 'QB-'||coalesce(nullif(_p->>'DocNumber',''), _r.external_id);
    insert into public.invoices(tenant_id, invoice_number, client_name, customer_id, subtotal, total, tax, balance, amount_paid, due_date, status, created_by)
      values(_t, _nm, coalesce(_p->'CustomerRef'->>'name','QuickBooks'), _cid,
        round(_tot-_tax,2), _tot, round(_tax,2), _tot, 0, nullif(_p->>'DueDate','')::date, 'sent', coalesce(auth.uid(), _t))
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
revoke all on function public.connector_map_run(text) from public, anon;
grant execute on function public.connector_map_run(text) to authenticated;

-- ════════════════════════════════════════════════════════════════════════════════════════════════
-- C) [MEDIO · fuga PII intra-tenant] connector_import es leíble directo por CUALQUIER autenticado del tenant
--    vía PostgREST, saltando el gate CEO+ de las RPC de respaldo. Revocar el SELECT directo (el respaldo usa
--    RPCs definer CEO+; los badges usan connector_record_map, que NO es PII y se deja accesible).
-- ════════════════════════════════════════════════════════════════════════════════════════════════
revoke select on public.connector_import from authenticated, anon;

-- ════════════════════════════════════════════════════════════════════════════════════════════════
-- D) [MEDIO · GL honesto] Reclasificación histórica del IVU de las 16 facturas QB ya importadas:
--    hoy tienen tax=0 → _gl_post_invoice acreditó el IVU completo a 4100 (ingreso). Corregir la factura y
--    anular+re-postear el asiento con el split correcto (ingreso 4100 vs IVU por pagar 2120). Idempotente:
--    solo toca las que aún difieren. NO toca el cobro/caja (asientos source_type='income', intactos).
-- ════════════════════════════════════════════════════════════════════════════════════════════════
do $$
declare _r record;
begin
  for _r in
    select i.id, i.total, i.created_by, i.tenant_id, i.created_at, i.invoice_number, i.client_name,
      coalesce((ci.payload->'TxnTaxDetail'->>'TotalTax')::numeric,0) as qb_tax
    from public.connector_record_map m
    join public.invoices i on i.id=m.target_id
    join public.connector_import ci on ci.tenant_id=m.tenant_id and ci.connector_key=m.connector_key and ci.entity_type='Invoice' and ci.external_id=m.external_id
    where m.connector_key='quickbooks' and m.target_table='invoices'
      and coalesce((ci.payload->'TxnTaxDetail'->>'TotalTax')::numeric,0) > 0
      and round(coalesce(i.tax,0),2) <> round(coalesce((ci.payload->'TxnTaxDetail'->>'TotalTax')::numeric,0),2)
  loop
    update public.invoices set tax=round(_r.qb_tax,2), subtotal=round(_r.total-_r.qb_tax,2), updated_at=now() where id=_r.id;
    update public.journal_entries set status='voided', voided_at=now(), voided_by=_r.created_by,
      void_reason='Reclasificación IVU importado de QuickBooks'
      where tenant_id=_r.tenant_id and source_type='invoice' and source_id=_r.id and status='posted';
    perform public._gl_post(_r.tenant_id, coalesce(_r.created_at::date, current_date),
      'Factura '||coalesce(_r.invoice_number,'')||' — '||coalesce(_r.client_name,''), 'invoice', _r.id,
      jsonb_build_array(
        jsonb_build_object('account_code','1120','debit',_r.total,'credit',0,'description','Cuenta por cobrar'),
        jsonb_build_object('account_code','4100','debit',0,'credit',round(_r.total-_r.qb_tax,2),'description','Ingreso devengado'),
        jsonb_build_object('account_code','2120','debit',0,'credit',round(_r.qb_tax,2),'description','IVU por pagar')
      ), _r.created_by);
  end loop;
end $$;

-- ════════════════════════════════════════════════════════════════════════════════════════════════
-- E) [MEDIO · robustez E8] connector_sync_begin: reaper de sesiones colgadas (>15 min) + LOCK anti doble-sync
--    (dos syncs concurrentes → dos refresh → QuickBooks rota el refresh → el perdedor queda inválido).
-- ════════════════════════════════════════════════════════════════════════════════════════════════
create or replace function public.connector_sync_begin(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _sid uuid;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if not exists (select 1 from public.connector_entitlements where tenant_id=_t and connector_key=p_key and active) then
    raise exception 'Conector no activo' using errcode='42501'; end if;
  update public.connector_sync_session set status='error', error='timeout', finished_at=now()
    where tenant_id=_t and connector_key=p_key and status='running' and started_at < now() - interval '15 minutes';
  if exists (select 1 from public.connector_sync_session where tenant_id=_t and connector_key=p_key and status='running') then
    raise exception 'Ya hay una sincronización en curso' using errcode='55006'; end if;
  insert into public.connector_sync_session(tenant_id, connector_key, status, started_at)
    values(_t, p_key, 'running', now()) returning id into _sid;
  return jsonb_build_object('session_id', _sid, 'tenant_id', _t);
end $function$;

-- ════════════════════════════════════════════════════════════════════════════════════════════════
-- F) [E3 honesto] get_connector_catalog expone needs_reauth + RPC service_role que el Edge llama al detectar
--    invalid_grant (token muerto) → el panel deja de MENTIR "conectado" y ofrece Reconectar.
-- ════════════════════════════════════════════════════════════════════════════════════════════════
create or replace function public.get_connector_catalog()
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select coalesce(jsonb_agg(jsonb_build_object(
    'key', c.key, 'name', c.name, 'category', c.category, 'status', c.status,
    'icon', c.icon, 'active', coalesce(e.active, false),
    'connected', coalesce(o.status = 'connected', false),
    'needs_reauth', coalesce(o.status = 'needs_reauth', false)
  ) order by c.sort), '[]'::jsonb)
  from public.connector_catalog c
  left join public.connector_entitlements e on e.connector_key = c.key and e.tenant_id = public.current_tenant()
  left join public.connector_oauth o on o.connector_key = c.key and o.tenant_id = public.current_tenant();
$function$;

create or replace function public.connector_mark_needs_reauth(p_tenant uuid, p_key text)
 returns void language sql security definer set search_path to 'public' as $function$
  update public.connector_oauth set status='needs_reauth', updated_at=now()
  where tenant_id=p_tenant and connector_key=p_key and status='connected';
$function$;
revoke all on function public.connector_mark_needs_reauth(uuid, text) from public, anon, authenticated;
grant execute on function public.connector_mark_needs_reauth(uuid, text) to service_role;

-- ════════════════════════════════════════════════════════════════════════════════════════════════
-- G) [ALTO · Intuit delete-on-request] connector_purge: borra los datos importados de QuickBooks del tenant
--    (snapshot crudo + procedencia + sesiones). Honra la Privacy Policy ("removemos los datos en 30 días")
--    y el requisito de borrado de Intuit. CEO+. No borra los registros ya adoptados por los departamentos
--    (esos son del tenant); sí elimina la data cruda de QB y los badges de procedencia.
-- ════════════════════════════════════════════════════════════════════════════════════════════════
create or replace function public.connector_purge(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _imp int; _map int; _ses int;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  delete from public.connector_record_map where tenant_id=_t and connector_key=p_key; get diagnostics _map = row_count;
  delete from public.connector_import where tenant_id=_t and connector_key=p_key; get diagnostics _imp = row_count;
  delete from public.connector_sync_session where tenant_id=_t and connector_key=p_key; get diagnostics _ses = row_count;
  return jsonb_build_object('import_rows', _imp, 'mapped_rows', _map, 'sessions', _ses);
end $function$;
revoke all on function public.connector_purge(text) from public, anon;
grant execute on function public.connector_purge(text) to authenticated;

commit;
