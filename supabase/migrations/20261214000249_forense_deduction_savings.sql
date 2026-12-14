-- FF-13d.1 · Ahorro $ real por deducción para "Tu Negocio" (chip Deducciones). Downstream puro: NO toca el
-- motor. Devuelve by_code = {code → suma de savings_estimate} del mes (un code del catálogo puede tener varias
-- líneas en el paquete, p.ej. FED-162 desglosado por cuenta → se SUMAN). Gate de desbloqueo idéntico al paquete.
create or replace function public.get_forense_deduction_savings(p_period_month date default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_sub boolean;
  v_m date;
  v_by jsonb;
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
  select coalesce(jsonb_object_agg(code, s), '{}'::jsonb) into v_by
  from (
    select d->>'code' as code,
           sum(coalesce(nullif(d->>'savings_estimate', '')::numeric, 0)) as s
    from public.optimizer_runs r, jsonb_array_elements(r.package->'deductions') d
    where r.tenant_id = v_tenant and r.period_month = v_m and d->>'code' is not null
    group by d->>'code'
  ) q;
  return jsonb_build_object('state', 'unlocked', 'period', to_char(v_m, 'YYYY-MM-DD'), 'by_code', v_by);
end; $$;
revoke all on function public.get_forense_deduction_savings(date) from public, anon;
grant execute on function public.get_forense_deduction_savings(date) to authenticated;
