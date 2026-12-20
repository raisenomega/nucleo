-- ============================================================================
-- SUB-DEUDA CUOTA · Aviso de cuota IA (read-only, super-admin) por tenant Starter.
--   El corte duro ya vive en _web_agent_quota_ok (migr ..060). Esto es SOLO el
--   aviso proactivo: % del mes corriente vs el tope Starter ($29 / 3.000 msgs),
--   con banda ok / warn(>=80%) / full(>=100%) para que el dueño actue ANTES del
--   corte (upsell o BYOK). Reusa EXACTO el calculo del gate: mismo date_trunc del
--   mes, mismo agent_code='vendedor_web' para msgs, mismo cost_usd total para $.
--   No corta, no notifica, no persiste: lee ai_usage_log. Solo Starter (unico
--   plan con cap de plataforma cableado hoy). superadmin-only; DEFINER.
-- ============================================================================
begin;

create or replace function public.get_ai_quota_utilization()
 returns jsonb language plpgsql stable security definer set search_path to 'public'
as $fn$
declare _res jsonb; _cap_msgs constant int := 3000; _cap_usd constant numeric := 29.00;
begin
  if not public.is_superadmin() then return '[]'::jsonb; end if;
  with starter as (
    select t.id, coalesce(nullif(t.legal_name,''), t.display_name, '—') as name
    from public.tenants t
    left join public.tenant_subscription s on s.tenant_id = t.id
    where coalesce(s.plan_base, 'plan_starter') = 'plan_starter'
  ), usage as (
    select tenant_id,
           count(*) filter (where agent_code = 'vendedor_web' and status = 'ok') as used_msgs,
           coalesce(sum(cost_usd), 0) as used_usd
    from public.ai_usage_log
    where created_at >= date_trunc('month', now())
    group by tenant_id
  ), merged as (
    select st.id, st.name, u.used_msgs, u.used_usd
    from starter st
    join usage u on u.tenant_id = st.id   -- solo tenants Starter que consumieron este mes
  ), banded as (
    select id, name, used_msgs, used_usd,
           greatest(used_msgs::numeric / _cap_msgs, used_usd / _cap_usd) as pct
    from merged
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'tenant_id', id, 'name', name,
    'used_msgs', used_msgs, 'cap_msgs', _cap_msgs,
    'used_usd', round(used_usd, 4), 'cap_usd', _cap_usd,
    'pct', round(pct * 100, 1),
    'band', case when pct >= 1 then 'full' when pct >= 0.8 then 'warn' else 'ok' end
  ) order by pct desc), '[]'::jsonb) into _res from banded;
  return _res;
end $fn$;

revoke all on function public.get_ai_quota_utilization() from public, anon, authenticated;
grant execute on function public.get_ai_quota_utilization() to authenticated;

commit;
