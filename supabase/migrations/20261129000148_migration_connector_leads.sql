-- CONNECTOR HUB · R2 — Migración (Smart CSV + IA). Import idempotente de una lista de contactos/clientes
-- (CSV del sistema viejo) a `leads` del CRM. El mapeo columnas→campos lo hace la IA (Edge, con la key BYOK);
-- esta RPC hace la ESCRITURA determinista e idempotente (dedupe por teléfono del tenant). CEO+ / tenant-safe.

begin;

-- Registrar "Migración" como conector construido en el catálogo.
insert into public.connector_catalog(key, name, category, status, icon, sort) values
  ('migration','Migración (CSV + IA)','migration','built','upload',5)
on conflict (key) do update set name=excluded.name, category=excluded.category,
  status=excluded.status, icon=excluded.icon, sort=excluded.sort, updated_at=now();

-- Import idempotente de leads desde filas ya mapeadas (array de objetos con los campos destino).
create or replace function public.import_leads_batch(p_rows jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _u uuid := auth.uid();
        _row jsonb; _name text; _phone text; _ins int := 0; _skip int := 0;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if jsonb_typeof(p_rows) <> 'array' then raise exception 'p_rows debe ser un array' using errcode='22023'; end if;
  for _row in select * from jsonb_array_elements(p_rows) loop
    _name := nullif(btrim(coalesce(_row->>'contact_name','')), '');
    _phone := nullif(btrim(coalesce(_row->>'phone','')), '');
    if _name is null or _phone is null then _skip := _skip + 1; continue; end if;
    if exists (select 1 from public.leads where tenant_id=_t and phone=_phone and deleted_at is null) then
      _skip := _skip + 1; continue;  -- ya existe → no duplica
    end if;
    insert into public.leads(tenant_id, contact_name, phone, email, address, city, service_requested,
        quoted_price, lead_source, notes, temperature, status, attended_by, call_date, created_by,
        evidence_urls, custom_fields)
      values(_t, _name, _phone, nullif(btrim(coalesce(_row->>'email','')),''),
        nullif(btrim(coalesce(_row->>'address','')),''), nullif(btrim(coalesce(_row->>'city','')),''),
        nullif(btrim(coalesce(_row->>'service_requested','')),''),
        case when (_row->>'quoted_price') ~ '^[0-9]+(\.[0-9]+)?$' then (_row->>'quoted_price')::numeric else null end,
        coalesce(nullif(btrim(coalesce(_row->>'lead_source','')),''),'Migración'),
        nullif(btrim(coalesce(_row->>'notes','')),''),
        'cold', 'nuevo', _u, current_date, _u, '[]'::jsonb, '{}'::jsonb);
    _ins := _ins + 1;
  end loop;
  return jsonb_build_object('inserted', _ins, 'skipped', _skip, 'total', _ins + _skip);
end $function$;
revoke all on function public.import_leads_batch(jsonb) from public, anon;
grant execute on function public.import_leads_batch(jsonb) to authenticated;

commit;
