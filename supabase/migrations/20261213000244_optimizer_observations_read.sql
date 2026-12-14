-- FF-6c.4b (Slice 2) · La RPC de lectura ahora sirve la BITÁCORA real (tabla optimizer_observations), no las
-- secciones del paquete. Mismo candado: desbloqueado (entitlement OR subsidia ZRamos) → observaciones tipadas
-- completas; bloqueado → solo conteo de actividad (sin texto vendible). SECURITY DEFINER para leer la tabla
-- (que no tiene SELECT para authenticated) con el gate adentro. Esto es lo que diferencia Observaciones de Paquetes.
create or replace function public.get_optimizer_observations()
returns jsonb language sql stable security definer set search_path = public as $$
  with t as (select public.current_tenant() as tid),
  gated as (
    select distinct o.period_month,
      (coalesce((select e.status from public.optimizer_entitlements e
                 where e.tenant_id = (select tid from t) and e.period_month = o.period_month) = 'unlocked', false)
       or public.is_platform_subsidized((select tid from t))) as unlocked
    from public.optimizer_observations o
    where o.tenant_id = (select tid from t)
  )
  select coalesce(jsonb_agg(
    case when g.unlocked then
      jsonb_build_object(
        'month', to_char(g.period_month, 'YYYY-MM-DD'), 'state', 'unlocked',
        'items', (select coalesce(jsonb_agg(jsonb_build_object(
                    'agent_code', o.agent_code, 'obs_type', o.obs_type, 'title', o.title,
                    'body', o.body, 'citation', o.citation, 'source_badges', o.source_badges
                  ) order by o.agent_code, o.created_at), '[]'::jsonb)
                  from public.optimizer_observations o
                  where o.tenant_id = (select tid from t) and o.period_month = g.period_month),
        'generated_at', (select max(o.created_at) from public.optimizer_observations o
                         where o.tenant_id = (select tid from t) and o.period_month = g.period_month))
    else
      jsonb_build_object(
        'month', to_char(g.period_month, 'YYYY-MM-DD'), 'state', 'locked',
        'activity', jsonb_build_object(
          'count', (select count(*) from public.optimizer_observations o
                    where o.tenant_id = (select tid from t) and o.period_month = g.period_month),
          'generated_at', (select max(o.created_at) from public.optimizer_observations o
                           where o.tenant_id = (select tid from t) and o.period_month = g.period_month)))
    end
    order by g.period_month desc), '[]'::jsonb)
  from gated g;
$$;
revoke all on function public.get_optimizer_observations() from public, anon;
grant execute on function public.get_optimizer_observations() to authenticated;
