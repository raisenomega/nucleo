-- R7 · tool de retenciones de nómina para el Oficial de Rentas (cómputo determinista).
-- Replica la lógica de calculate_payroll_deductions (lee payroll_deduction_rules) con firma ÚNICA
-- (numeric, text) y current_tenant(): el overload de calculate_payroll_deductions (3-arg y 7-arg ambos
-- aceptan 3 args) daría "function is not unique", por eso NO se llama. Migración solo-función.

create or replace function public.get_payroll_deductions(p_gross numeric, p_worker_type text default 'employee')
returns jsonb language sql stable security definer set search_path = public as $$
  with r as (
    select label, applies_to, rate,
      case when calc_type = 'fixed_amount' then rate else round(p_gross * rate / 100, 2) end as amt
    from public.payroll_deduction_rules
    where tenant_id = public.current_tenant() and active
      and applies_to = any(case when p_worker_type <> 'employee' then array['contractor'] else array['employee','employer'] end)
  ),
  a as (
    select
      coalesce(jsonb_agg(jsonb_build_object('label',label,'rate',rate,'base',p_gross,'amount',amt) order by label) filter (where applies_to in ('employee','contractor')),'[]'::jsonb) as ded,
      coalesce(jsonb_agg(jsonb_build_object('label',label,'rate',rate,'base',p_gross,'amount',amt) order by label) filter (where applies_to = 'employer'),'[]'::jsonb) as con,
      coalesce(sum(amt) filter (where applies_to in ('employee','contractor')),0) as ted,
      coalesce(sum(amt) filter (where applies_to = 'employer'),0) as tec
    from r
  )
  select jsonb_build_object('gross',p_gross,'employee_deductions',ded,'employer_contributions',con,
    'total_employee_deductions',ted,'total_employer_contributions',tec,
    'net_salary',p_gross - ted,'total_employer_cost',p_gross + tec) from a;
$$;

revoke all on function public.get_payroll_deductions(numeric, text) from public, anon;
grant execute on function public.get_payroll_deductions(numeric, text) to authenticated;
