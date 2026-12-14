-- FF-13d (alineación a maqueta) · El bloque VALOR gana selector de mes: el reader acepta p_period_month
-- opcional (null = último mes ready) y el YTD es consciente del mes (acumula meses desbloqueados del año
-- hasta el mes elegido, inclusive). DROP+CREATE por cambio de firma → se RE-REVOCA public/anon (gotcha
-- recrear función reintroduce EXECUTE a PUBLIC). Gate de desbloqueo idéntico a get_optimizer_package.
drop function if exists public.get_forense_value_summary();
create or replace function public.get_forense_value_summary(p_period_month date default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_sub boolean;
  v_m date;
  v_month numeric;
  v_ytd numeric;
  v_dedux int;
begin
  if v_tenant is null then
    return jsonb_build_object('state', 'none');
  end if;
  v_sub := public.is_platform_subsidized(v_tenant);
  if p_period_month is null then
    select max(period_month) into v_m from public.optimizer_runs
      where tenant_id = v_tenant and status = 'ready' and package is not null;
  else
    select period_month into v_m from public.optimizer_runs
      where tenant_id = v_tenant and period_month = p_period_month
        and status = 'ready' and package is not null;
  end if;
  if v_m is null then
    return jsonb_build_object('state', 'none');
  end if;
  if not (v_sub or exists (
      select 1 from public.optimizer_entitlements e
      where e.tenant_id = v_tenant and e.period_month = v_m and e.status = 'unlocked')) then
    return jsonb_build_object('state', 'locked', 'period', to_char(v_m, 'YYYY-MM-DD'));
  end if;
  select coalesce((r.package->'summary'->>'savings_total')::numeric, 0),
         coalesce((r.package->'summary'->>'deductions_count')::int,
                  jsonb_array_length(coalesce(r.package->'deductions', '[]'::jsonb)))
    into v_month, v_dedux
    from public.optimizer_runs r
    where r.tenant_id = v_tenant and r.period_month = v_m;
  select coalesce(sum((r.package->'summary'->>'savings_total')::numeric), 0)
    into v_ytd
    from public.optimizer_runs r
    where r.tenant_id = v_tenant and r.status = 'ready' and r.package is not null
      and extract(year from r.period_month) = extract(year from v_m)
      and r.period_month <= v_m
      and (v_sub or exists (
        select 1 from public.optimizer_entitlements e
        where e.tenant_id = v_tenant and e.period_month = r.period_month and e.status = 'unlocked'));
  return jsonb_build_object(
    'state', 'unlocked',
    'period', to_char(v_m, 'YYYY-MM-DD'),
    'month_savings', v_month,
    'ytd_savings', v_ytd,
    'deductions_count', v_dedux
  );
end; $$;
revoke all on function public.get_forense_value_summary(date) from public, anon;
grant execute on function public.get_forense_value_summary(date) to authenticated;
