-- /planes · "Mi suscripción": actividad REAL de conectores del tenant (para la tarjeta de sincronización).
-- NO es metering de llamadas API (ese no existe) → se expone SOLO lo real: por cada conector ACTIVO del
-- tenant, su última sesión de sync (estado + registros sincronizados + fecha). connector_catalog se lee vía
-- RPC definer; este RPC SECURITY DEFINER acota todo a current_tenant() (aislamiento intacto). No crea tablas.

create or replace function public.get_my_connector_activity()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _out jsonb;
begin
  if _t is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'key', e.connector_key, 'name', c.name, 'icon', c.icon,
      'status', s.status, 'records', coalesce(s.records, 0), 'last_sync', s.last_sync
    ) order by c.sort), '[]'::jsonb)
    into _out
  from public.connector_entitlements e
  join public.connector_catalog c on c.key = e.connector_key
  left join lateral (
    select ss.status, coalesce(ss.finished_at, ss.started_at) as last_sync,
           (select coalesce(sum(value::int), 0) from jsonb_each_text(ss.counts)) as records
    from public.connector_sync_session ss
    where ss.tenant_id = _t and ss.connector_key = e.connector_key
    order by ss.started_at desc limit 1
  ) s on true
  where e.tenant_id = _t and e.active;
  return _out;
end $function$;

grant execute on function public.get_my_connector_activity() to authenticated;
