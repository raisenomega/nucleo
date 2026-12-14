-- FF-13d · Reader AGREGADO para el bloque VALOR/AHORRO del Resumen. Downstream puro: NO toca el motor.
-- Devuelve en una llamada el ahorro del último mes 'ready' + YTD (del año de ese mes) + # deducciones,
-- con el MISMO gate de desbloqueo que get_optimizer_package (..240): unlocked = entitlement OR subsidia.
-- YTD suma SOLO meses desbloqueados (honesto: quien paga mes a mes ve lo pagado; el subsidiado ve todo).
-- Runs pre-contrato-v2 (sin 'summary') aportan 0 por coalesce: honesto, no inventa cifras.
create or replace function public.get_forense_value_summary()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_sub boolean;
  v_last date;
  v_month numeric;
  v_ytd numeric;
  v_dedux int;
begin
  if v_tenant is null then
    return jsonb_build_object('state', 'none');
  end if;
  v_sub := public.is_platform_subsidized(v_tenant);
  select max(period_month) into v_last
    from public.optimizer_runs
    where tenant_id = v_tenant and status = 'ready' and package is not null;
  if v_last is null then
    return jsonb_build_object('state', 'none');
  end if;
  if not (v_sub or exists (
      select 1 from public.optimizer_entitlements e
      where e.tenant_id = v_tenant and e.period_month = v_last and e.status = 'unlocked')) then
    return jsonb_build_object('state', 'locked', 'period', to_char(v_last, 'YYYY-MM-DD'));
  end if;
  select coalesce((r.package->'summary'->>'savings_total')::numeric, 0),
         coalesce((r.package->'summary'->>'deductions_count')::int,
                  jsonb_array_length(coalesce(r.package->'deductions', '[]'::jsonb)))
    into v_month, v_dedux
    from public.optimizer_runs r
    where r.tenant_id = v_tenant and r.period_month = v_last;
  select coalesce(sum((r.package->'summary'->>'savings_total')::numeric), 0)
    into v_ytd
    from public.optimizer_runs r
    where r.tenant_id = v_tenant and r.status = 'ready' and r.package is not null
      and extract(year from r.period_month) = extract(year from v_last)
      and (v_sub or exists (
        select 1 from public.optimizer_entitlements e
        where e.tenant_id = v_tenant and e.period_month = r.period_month and e.status = 'unlocked'));
  return jsonb_build_object(
    'state', 'unlocked',
    'period', to_char(v_last, 'YYYY-MM-DD'),
    'month_savings', v_month,
    'ytd_savings', v_ytd,
    'deductions_count', v_dedux
  );
end; $$;
revoke all on function public.get_forense_value_summary() from public, anon;
grant execute on function public.get_forense_value_summary() to authenticated;
