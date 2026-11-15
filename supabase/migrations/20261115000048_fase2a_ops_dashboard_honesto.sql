-- Fase 2a — Dashboard operativo honesto (b86e8aa4, HIGH).
-- Dos síntomas que hacían ver el tablero "en cero total" sin que el pipeline esté caído:
--   1) get_ops_dashboard solo miraba current_date → en blanco cualquier momento sin ruta de HOY,
--      aunque haya rutas casi a diario. Ahora cae al día MÁS RECIENTE con ruta (<= hoy) y lo declara
--      con ref_date/is_today, para no leerse como "sistema caído".
--   2) No exponía salud de GPS. Agrega fleet_gps_last_seen + fleet_assets: así el tablero puede decir
--      "GPS desactualizado hace X" en vez de mostrar 0 sin explicación (el GPS real murió hace meses;
--      ese feed lo reconecta el operador — el sistema solo debe declararlo con honestidad).
-- Solo lectura; CREATE OR REPLACE conserva firma y todas las llaves previas (aditivo).

create or replace function public.get_ops_dashboard()
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare _t uuid := current_tenant(); _ref date;
begin
  if not public.can_access_module('dashboard','view') then return '{}'::jsonb; end if;
  -- Día de referencia: hoy si tiene ruta; si no, el día más reciente con ruta (<= hoy).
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
    'fleet_in_service', (select count(*) from public.tenant_assets where tenant_id = _t and gps_enabled and status = 'in_use'),
    'fleet_assets', (select count(*) from public.tenant_assets where tenant_id = _t and gps_enabled and is_active),
    'fleet_gps_last_seen', (select max(l.recorded_at) from public.asset_gps_logs l
      join public.tenant_assets a on a.id = l.asset_id where a.tenant_id = _t and a.gps_enabled and a.is_active),
    'geofence_events_today', (select count(*) from public.geofence_events where tenant_id = _t and recorded_at::date = current_date),
    'maint_alerts', (select count(*) from public.notifications where tenant_id = _t and kind = 'maintenance_due' and read_at is null),
    'customers_active', (select count(*) from public.customer_profiles where tenant_id = _t and is_active),
    'customers_new', (select count(*) from public.customer_profiles where tenant_id = _t and created_at >= date_trunc('month', current_date)),
    'customers_debt', (select count(distinct i.customer_id) from public.invoices i where i.tenant_id = _t and i.customer_id is not null
      and i.status in ('sent','partially_paid','overdue') and i.balance > 0));
end $function$;
