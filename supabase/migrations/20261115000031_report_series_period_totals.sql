-- get_report_series · período exacto (fix del informe SEMANAL).
-- Bug: report_series_months arma buckets por MES calendario (generate_series + [m, m+1mes)), así que un
-- rango sub-mes (ej. semana 07-14 nov) devolvía el MES completo en 'months' → el informe Semanal (WoW)
-- comparaba semanas contra meses enteros. Los 'cuts' ya acotaban bien (between _from and _to).
-- Fix (el que pide el backlog, sin romper 'months' que /reports usa para gráficos): nuevo helper
-- report_series_period con los totales EXACTOS del rango, expuesto como 'period_totals'.

create or replace function public.report_series_period(_tid uuid, _from date, _to date)
returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'from', _from, 'to', _to,
    'income', inc, 'expense', exp, 'payroll', pay, 'extraordinary', ext,
    'marketing_spent', msp, 'marketing_budget', mbg,
    'leads_new', lnew, 'leads_converted', lconv, 'leads_quoted', lq,
    'routes_completed', rc, 'routes_not_attended', rna,
    'balance', inc-exp-pay-ext,
    'margin_pct', case when inc>0 then round(100.0*(inc-exp-pay-ext)/inc,1) else 0 end)
  from (
    select
      coalesce((select sum(amount) from income where tenant_id=_tid and income_date between _from and _to and deleted_at is null),0) inc,
      coalesce((select sum(amount) from expenses where tenant_id=_tid and expense_date between _from and _to and deleted_at is null),0) exp,
      coalesce((select sum(coalesce(nullif(total_employer_cost,0),amount)) from payroll where tenant_id=_tid and pay_date between _from and _to and deleted_at is null),0) pay,
      coalesce((select sum(amount) from extraordinary_payments where tenant_id=_tid and payment_date between _from and _to and deleted_at is null),0) ext,
      coalesce((select sum(amount) from marketing_expenses where tenant_id=_tid and expense_date between _from and _to and deleted_at is null),0) msp,
      coalesce((select sum(budgeted_amount) from marketing_budgets where tenant_id=_tid and month between date_trunc('month',_from) and _to),0) mbg,
      coalesce((select count(*) from leads where tenant_id=_tid and created_at::date between _from and _to and deleted_at is null),0) lnew,
      coalesce((select count(*) from leads where tenant_id=_tid and status='converted' and created_at::date between _from and _to and deleted_at is null),0) lconv,
      coalesce((select sum(quoted_price) from leads where tenant_id=_tid and created_at::date between _from and _to and deleted_at is null),0) lq,
      coalesce((select count(*) from route_stops s join service_routes r on r.id=s.route_id where r.tenant_id=_tid and r.route_date between _from and _to and s.status='Completada'),0) rc,
      coalesce((select count(*) from route_stops s join service_routes r on r.id=s.route_id where r.tenant_id=_tid and r.route_date between _from and _to and s.status='No atendido'),0) rna
  ) s;
$$;

-- Fachada: agrega 'period_totals' (rango exacto) junto a 'months' (serie mensual, sin cambios).
create or replace function public.get_report_series(p_from date, p_to date)
returns jsonb language sql stable security definer set search_path = public as $$
  select case when public.can_access_module('income','view') or public.can_access_module('expenses','view')
    then jsonb_build_object('months', public.report_series_months(public.current_tenant(), p_from, p_to),
                            'period_totals', public.report_series_period(public.current_tenant(), p_from, p_to))
         || public.report_series_cuts(public.current_tenant(), p_from, p_to)
    else jsonb_build_object('months', '[]'::jsonb) end;
$$;
grant execute on function public.get_report_series(date, date) to authenticated;

-- Cierra la fila de backlog de benchmark.
update public.agent_backlog set status='solucionado', resolved_at=now(), updated_at=now()
where status in ('pendiente','en_revision')
  and (title ilike '%report_series%' or location ilike '%report_series%');
