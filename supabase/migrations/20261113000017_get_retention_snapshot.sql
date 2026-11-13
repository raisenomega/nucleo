-- Customer Success · snapshot de retención (determinista, desde la actividad real de rutas).
-- Agrupa route_stops completadas por cliente: ingreso, visitas, última visita y días inactivo.
-- at_risk = sin visita en p_days. Tenant-seguro (current_tenant). Migración solo-función.

create or replace function public.get_retention_snapshot(p_days int default 60)
returns jsonb language sql stable security definer set search_path = public as $$
  with c as (
    select s.client_name,
      count(*) filter (where s.status = 'Completada') as visits,
      coalesce(sum(s.actual_amount) filter (where s.status = 'Completada'), 0) as revenue,
      max(r.route_date) filter (where s.status = 'Completada') as last_visit
    from public.route_stops s
    join public.service_routes r on r.id = s.route_id
    where r.tenant_id = public.current_tenant() and s.client_name is not null and r.deleted_at is null
    group by s.client_name
  )
  select jsonb_build_object(
    'total_clients', (select count(*) from c where visits > 0),
    'at_risk', coalesce((select jsonb_agg(jsonb_build_object(
        'client', client_name, 'visits', visits, 'revenue', revenue,
        'last_visit', last_visit, 'days_inactive', (current_date - last_visit)) order by revenue desc)
      from c where last_visit is not null and last_visit < current_date - p_days), '[]'::jsonb),
    'top_clients', coalesce((select jsonb_agg(jsonb_build_object(
        'client', client_name, 'visits', visits, 'revenue', revenue, 'last_visit', last_visit) order by revenue desc)
      from (select * from c where visits > 0 order by revenue desc limit 10) t), '[]'::jsonb)
  );
$$;

revoke all on function public.get_retention_snapshot(int) from public, anon;
grant execute on function public.get_retention_snapshot(int) to authenticated;
