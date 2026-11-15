-- get_payroll_cost_snapshot · nómina AGREGADA sin PII, accesible a los agentes (authenticated).
-- Contexto: get_payroll_summary se revocó de authenticated en migr 355 (SIDE-6) porque su campo
-- 'by_employee' expone dato por-empleado (nombre + sueldo). Los agentes Contador / Oficial de Rentas /
-- HR Manager lo seguían listando → "permission denied" (42501) en cada diagnóstico de nómina, cobertura
-- de caja y retenciones (16 filas en agent_backlog). Este agregado devuelve SOLO totales + headcount
-- (cero nombres), apto para authenticated. get_payroll_summary queda revocada (no se deshace SIDE-6).

create or replace function public.get_payroll_cost_snapshot(p_month date default current_date)
returns jsonb language sql stable security definer set search_path = public as $$
  with t as (select public.current_tenant() as tid, date_trunc('month',p_month)::date as m0,
                    (date_trunc('month',p_month)+interval '1 month')::date as m1),
  p as (
    select coalesce(nullif(pr.gross_salary,0),pr.amount) as gross,
           coalesce(nullif(pr.net_salary,0),pr.amount)   as net,
           coalesce(nullif(pr.total_employer_cost,0),pr.amount) as cost
    from t join public.payroll pr on pr.tenant_id=t.tid
      and pr.pay_date>=t.m0 and pr.pay_date<t.m1 and pr.deleted_at is null
  )
  select jsonb_build_object(
    'month', (select m0 from t),
    'employee_count', coalesce((select count(*) from p),0),
    'total_gross', coalesce((select sum(gross) from p),0),
    'total_net', coalesce((select sum(net) from p),0),
    'total_employer_cost', coalesce((select sum(cost) from p),0),
    'total_withheld', coalesce((select sum(gross-net) from p),0));
$$;
revoke all on function public.get_payroll_cost_snapshot(date) from public, anon;
grant execute on function public.get_payroll_cost_snapshot(date) to authenticated;

-- Cierra el backlog: los ~16 gritos de nómina de Contador / Oficial de Rentas / HR quedan resueltos
-- (convención: el propio fix marca solucionado). NO toca las filas que no son de nómina de HR
-- (ej. "Johanny Liz laborCost sin actividad", anomalía incomeCollected) por el filtro de título.
update public.agent_backlog set status='solucionado', resolved_at=now(), resolved_by=null, updated_at=now()
where status in ('pendiente','en_revision')
  and agent_code in ('contador','oficial_rentas','hr_manager')
  and (title ilike '%payroll_summary%' or title ilike '%nómina%' or title ilike '%nomina%'
       or title ilike '%permiso denegado%' or title ilike '%permission denied%');
