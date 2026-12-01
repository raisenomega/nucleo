-- CONNECTOR HUB · Google Workspace GW-Z2 v2 — además de Calendar→Agenda, reparte Google Contactos (People API,
-- entity_type='people.connections') → customer_profiles (Clientes, individual). Mapeado contra payloads reales de
-- People API (names/emailAddresses/phoneNumbers/organizations/addresses, arreglos → índice 0). Dedupe por email
-- (on conflict do nothing + búsqueda del existente). Procedencia en connector_record_map. Idempotente por external_id.

create or replace function public.connector_map_run_google(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _r record; _p jsonb; _tid uuid; _starts timestamptz; _ends timestamptz; _status text;
        _em text; _nm text; _ne int := 0; _nc int := 0;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;

  -- Calendar (eventos) → appointments (Agenda)
  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='calendar.events' loop
    _p := _r.payload;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='calendar.events' and external_id=_r.external_id) then continue; end if;
    _starts := coalesce(_p->'start'->>'dateTime', _p->'start'->>'date')::timestamptz;
    if _starts is null then continue; end if;
    _ends := coalesce(_p->'end'->>'dateTime', _p->'end'->>'date')::timestamptz;
    if _ends is null or _ends <= _starts then _ends := _starts + interval '30 minutes'; end if;
    _status := case when _p->>'status' = 'cancelled' then 'cancelada' when _p->>'status' = 'confirmed' then 'confirmada' else 'agendada' end;
    insert into public.appointments(tenant_id, title, starts_at, ends_at, status, notes, meeting_link, notify_client)
      values(_t, coalesce(nullif(_p->>'summary',''), '(Sin título)'), _starts, _ends, _status, _p->>'description', _p->>'hangoutLink', false)
      returning id into _tid;
    insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
      values(_t, p_key, 'calendar.events', _r.external_id, 'appointments', _tid) on conflict do nothing;
    _ne := _ne + 1;
  end loop;

  -- Contactos (People API) → customer_profiles individual
  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='people.connections' loop
    _p := _r.payload; _tid := null;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='people.connections' and external_id=_r.external_id) then continue; end if;
    _em := nullif(trim(coalesce(_p->'emailAddresses'->0->>'value','')),'');
    _nm := coalesce(nullif(_p->'names'->0->>'displayName',''),
                    nullif(trim(coalesce(_p->'names'->0->>'givenName','')||' '||coalesce(_p->'names'->0->>'familyName','')),''),
                    'Google '||_r.external_id);
    insert into public.customer_profiles(tenant_id, full_name, display_name, company_name, email, phone, address, city, state, zip_code, source, customer_type)
      values(_t, _nm, _nm, _p->'organizations'->0->>'name', _em, _p->'phoneNumbers'->0->>'value',
        _p->'addresses'->0->>'streetAddress', _p->'addresses'->0->>'city', _p->'addresses'->0->>'region', _p->'addresses'->0->>'postalCode', 'import', 'individual')
      on conflict do nothing returning id into _tid;
    if _tid is null and _em is not null then
      select id into _tid from public.customer_profiles where tenant_id=_t and user_id is null and source='import' and lower(trim(email))=lower(_em) limit 1;
    end if;
    if _tid is not null then
      insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
        values(_t, p_key, 'people.connections', _r.external_id, 'customer_profiles', _tid) on conflict do nothing;
      _nc := _nc + 1;
    end if;
  end loop;

  return jsonb_build_object('events', _ne, 'contacts', _nc);
end $function$;
revoke all on function public.connector_map_run_google(text) from public, anon;
grant execute on function public.connector_map_run_google(text) to authenticated;
