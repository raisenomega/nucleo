-- get_ops_dashboard v3: cierra lo que el Despachador demandaba al backlog (#13 del 1x1):
--   - routes_detail: desglose POR RUTA (paradas, completadas, pendientes, INGRESO por ruta y vehículo).
--     El ingreso por ruta SÍ es operativo (route_stops.amount_received/actual_amount/estimated_amount);
--     lo que NO está es el COSTO (combustible/horas/mantenimiento) → eso lo cruza Finanzas. Así el
--     agente nombra cuál ruta es menos eficiente/rentable con datos, y deriva solo el costo neto.
--   - fleet_gps_stale / fleet_gps_hours: flag determinista de "sin señal" (última posición > 48h o nula),
--     para que el agente diga "sin señal desde hace X" sin re-abrir una anomalía de backlog cada turno.
-- Todo el payload previo se preserva byte-a-byte. Mismo guard can_access_module('dashboard','view').

create or replace function public.get_ops_dashboard()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare _t uuid := current_tenant(); _ref date;
begin
  if not public.can_access_module('dashboard','view') then return '{}'::jsonb; end if;
  _ref := coalesce((select max(route_date) from public.service_routes
    where tenant_id = _t and deleted_at is null and route_date <= current_date), current_date);
  return jsonb_build_object(
    'ref_date', _ref,
    'is_today', (_ref = current_date),
    'routes_total', (select count(*) from public.service_routes where tenant_id = _t and route_date = _ref and deleted_at is null),
    'routes_done', (select count(*) from public.service_routes sr where sr.tenant_id = _t and sr.route_date = _ref and sr.deleted_at is null
      and not exists (select 1 from public.route_stops rs where rs.route_id = sr.id and rs.deleted_at is null and rs.status not like 'Completad%')),
    'stops_total', (select count(*) from public.route_stops rs join public.service_routes sr on sr.id = rs.route_id
      where sr.tenant_id = _t and sr.route_date = _ref and rs.deleted_at is null),
    'stops_done', (select count(*) from public.route_stops rs join public.service_routes sr on sr.id = rs.route_id
      where sr.tenant_id = _t and sr.route_date = _ref and rs.deleted_at is null and rs.status like 'Completad%'),
    -- Desglose POR RUTA: paradas/completadas/pendientes + ingreso de la ruta + vehículo. Ordenado por ingreso.
    'routes_detail', coalesce((select jsonb_agg(jsonb_build_object(
        'ruta', coalesce(nullif(trim(a.name), ''), 'Ruta ' || left(sr.id::text, 8)),
        'vehiculo', nullif(trim(a.name), ''),
        'paradas', d.paradas, 'completadas', d.completadas, 'pendientes', d.pendientes,
        'ingreso_ruta', d.ingreso) order by d.ingreso desc nulls last)
      from public.service_routes sr
      left join public.tenant_assets a on a.id = sr.asset_id
      left join lateral (select count(rs.id) as paradas,
          count(*) filter (where rs.status like 'Completad%') as completadas,
          count(*) filter (where rs.status not like 'Completad%') as pendientes,
          round(coalesce(sum(coalesce(rs.amount_received, rs.actual_amount, rs.estimated_amount, 0)), 0), 2) as ingreso
        from public.route_stops rs where rs.route_id = sr.id and rs.deleted_at is null) d on true
      where sr.tenant_id = _t and sr.route_date = _ref and sr.deleted_at is null), '[]'::jsonb),
    'fleet_in_service', (select count(*) from public.tenant_assets where tenant_id = _t and gps_enabled and status = 'in_use'),
    'fleet_assets', (select count(*) from public.tenant_assets where tenant_id = _t and gps_enabled and is_active),
    'fleet_gps_last_seen', (select max(l.recorded_at) from public.asset_gps_logs l
      join public.tenant_assets a on a.id = l.asset_id where a.tenant_id = _t and a.gps_enabled and a.is_active),
    -- Sin señal: última posición nula o de hace más de 48h (umbral de "stale"). Horas desde la última señal.
    'fleet_gps_stale', (select (max(l.recorded_at) is null or max(l.recorded_at) < now() - interval '48 hours')
      from public.asset_gps_logs l join public.tenant_assets a on a.id = l.asset_id
      where a.tenant_id = _t and a.gps_enabled and a.is_active),
    'fleet_gps_hours', (select round(extract(epoch from (now() - max(l.recorded_at))) / 3600.0)::int
      from public.asset_gps_logs l join public.tenant_assets a on a.id = l.asset_id
      where a.tenant_id = _t and a.gps_enabled and a.is_active),
    'geofence_events_today', (select count(*) from public.geofence_events where tenant_id = _t and recorded_at::date = current_date),
    'maint_alerts', (select count(*) from public.notifications where tenant_id = _t and kind = 'maintenance_due' and read_at is null),
    'customers_active', (select count(*) from public.customer_profiles where tenant_id = _t and is_active),
    'customers_new', (select count(*) from public.customer_profiles where tenant_id = _t and created_at >= date_trunc('month', current_date)),
    'customers_debt', (select count(distinct i.customer_id) from public.invoices i where i.tenant_id = _t and i.customer_id is not null
      and i.status in ('sent','partially_paid','overdue') and i.balance > 0));
end $$;
