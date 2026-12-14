-- FF-6c.4 · OBSERVACIONES DEL EQUIPO · vista DERIVADA (no toca el motor sellado) sobre optimizer_runs.
-- Feed transversal de las voces de los 3 agentes (auditor/contralor/oficial) por mes, con el MISMO candado
-- que el paquete: unlocked = (entitlement unlocked) OR is_platform_subsidized(tenant). Mes bloqueado → solo
-- tira de actividad (sin texto vendible). ZRamos (en platform_subsidies) ve las voces completas en vivo
-- vía ese OR, sin caso-especial en código. SECURITY DEFINER para leer el run con el gate adentro.
create or replace function public.get_optimizer_observations()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(
    case
      when coalesce(e.status = 'unlocked', false) or public.is_platform_subsidized(public.current_tenant())
      then jsonb_build_object(
        'month', to_char(r.period_month, 'YYYY-MM-DD'), 'state', 'unlocked',
        'voices', r.package->'sections',
        'badges', coalesce(r.provenance->'source_badges', '[]'::jsonb),
        'mode', coalesce(r.package->>'mode', ''), 'generated_at', r.updated_at)
      else jsonb_build_object(
        'month', to_char(r.period_month, 'YYYY-MM-DD'), 'state', 'locked',
        'activity', jsonb_build_object(
          'section_count', 3,
          'deductions_analyzed', coalesce((r.package->'data_snapshot'->>'deductions_count')::int, 0),
          'mode', coalesce(r.package->>'mode', ''), 'generated_at', r.updated_at))
    end
    order by r.period_month desc), '[]'::jsonb)
  from public.optimizer_runs r
  left join public.optimizer_entitlements e
    on e.tenant_id = r.tenant_id and e.period_month = r.period_month
  where r.tenant_id = public.current_tenant() and r.status = 'ready' and r.package is not null;
$$;
revoke all on function public.get_optimizer_observations() from public, anon;
grant execute on function public.get_optimizer_observations() to authenticated;
