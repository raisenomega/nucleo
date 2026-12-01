-- CONNECTOR HUB · Google Workspace GW-Z2 — reparto de Google Calendar a la AGENDA (appointments), mapeado contra
-- payloads reales. Eventos con hora o de día completo; ends_at>starts_at garantizado (CHECK); status Google→español;
-- notify_client=false (NO dispara emails al importar). Con procedencia en connector_record_map. Idempotente.

create or replace function public.connector_map_run_google(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _r record; _p jsonb; _tid uuid; _starts timestamptz; _ends timestamptz; _status text; _ne int := 0;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;

  for _r in select external_id, payload from public.connector_import
            where tenant_id=_t and connector_key=p_key and entity_type='calendar.events' loop
    _p := _r.payload;
    if exists(select 1 from public.connector_record_map where tenant_id=_t and connector_key=p_key and entity_type='calendar.events' and external_id=_r.external_id) then continue; end if;
    _starts := coalesce(_p->'start'->>'dateTime', _p->'start'->>'date')::timestamptz;
    if _starts is null then continue; end if; -- evento sin fecha válida → saltar
    _ends := coalesce(_p->'end'->>'dateTime', _p->'end'->>'date')::timestamptz;
    if _ends is null or _ends <= _starts then _ends := _starts + interval '30 minutes'; end if; -- respeta CHECK ends_at>starts_at
    _status := case when _p->>'status' = 'cancelled' then 'cancelada' when _p->>'status' = 'confirmed' then 'confirmada' else 'agendada' end;
    insert into public.appointments(tenant_id, title, starts_at, ends_at, status, notes, meeting_link, notify_client)
      values(_t, coalesce(nullif(_p->>'summary',''), '(Sin título)'), _starts, _ends, _status,
        _p->>'description', _p->>'hangoutLink', false)
      returning id into _tid;
    insert into public.connector_record_map(tenant_id, connector_key, entity_type, external_id, target_table, target_id)
      values(_t, p_key, 'calendar.events', _r.external_id, 'appointments', _tid) on conflict do nothing;
    _ne := _ne + 1;
  end loop;

  return jsonb_build_object('events', _ne);
end $function$;
revoke all on function public.connector_map_run_google(text) from public, anon;
grant execute on function public.connector_map_run_google(text) to authenticated;
