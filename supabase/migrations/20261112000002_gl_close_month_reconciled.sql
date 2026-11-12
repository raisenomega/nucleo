-- Arco 7 · Rodaja 2 (mensual) — close_month NO procede si el banco no está conciliado.
-- Replica el cuerpo VIVO + SOLO agrega el guard NOT_RECONCILED (|diff| > 0.01). Aplicada a prod por el owner
-- (dashboard) 2026-11-12; verificada objeto vivo.
create or replace function public.close_month(p_year integer, p_month integer)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare _t uuid := public.current_tenant(); _tot jsonb; _id uuid; _m1 date; _bank numeric; _diff numeric;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  _m1 := (make_date(p_year, p_month, 1) + interval '1 month')::date;
  if _m1 > date_trunc('month', current_date)::date then raise exception 'PERIOD_NOT_ENDED'; end if;
  if exists (select 1 from public.month_closures where tenant_id=_t and period_year=p_year and period_month=p_month)
    then raise exception 'ALREADY_CLOSED'; end if;
  _tot := public._month_totals(_t, p_year, p_month);
  select sum(real_balance) into _bank from public.bank_balance_records
    where tenant_id=_t and period_year=p_year and period_month=p_month;
  _diff := (public.get_reconciliation_snapshot(make_date(p_year, p_month, 1))->'bank_panel'->>'difference')::numeric;
  if _diff is not null and abs(_diff) > 0.01 then raise exception 'NOT_RECONCILED'; end if;
  insert into public.month_closures (
    tenant_id, period_month, period_year, total_income, total_expenses, total_payroll, total_extraordinary,
    retention_required, retention_deposited, net_balance, bank_balance, reconciliation_diff, closed_by)
  values (_t, p_month, p_year,
    (_tot->>'total_income')::numeric, (_tot->>'total_expenses')::numeric, (_tot->>'total_payroll')::numeric,
    (_tot->>'total_extraordinary')::numeric, (_tot->>'retention_required')::numeric, (_tot->>'retention_deposited')::numeric,
    (_tot->>'total_income')::numeric - (_tot->>'total_expenses')::numeric - (_tot->>'total_payroll')::numeric - (_tot->>'total_extraordinary')::numeric,
    _bank, _diff, auth.uid())
  returning id into _id;
  return jsonb_build_object('status','ok','closure_id',_id) || _tot;
end $function$;
