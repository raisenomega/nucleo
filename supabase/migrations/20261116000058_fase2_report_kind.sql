-- report_kind: separa los baselines Semanal (count=3, WoW) y Mensual (count=6, MoM/YoY) para que el
-- scorecard no mezcle peras con manzanas y el COO-Juez compare SIEMPRE dentro del mismo tipo de informe.

alter table public.agent_quality_scores add column if not exists report_kind text;

create or replace function public.record_agent_quality(p_job_id uuid)
returns int language plpgsql security definer set search_path to 'public'
as $function$
declare _n int; _tenant uuid;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  select tenant_id into _tenant from public.agent_report_jobs where id = p_job_id;
  if _tenant is null then raise exception 'JOB_NOT_FOUND'; end if;
  if _tenant <> current_tenant() then raise exception 'NOT_AUTHORIZED'; end if;
  delete from public.agent_quality_scores where job_id = p_job_id;
  insert into public.agent_quality_scores
    (tenant_id, job_id, agent_code, run_at, report_kind, outcome, mean_len, has_money, has_compare, has_method, data_coverage)
  select j.tenant_id, j.id, elem->>'agent_code', j.created_at,
    case when j.title ilike '%semanal%' then 'semanal' when j.title ilike '%mensual%' then 'mensual' else lower(j.title) end,
    case when strpos(m.md,'(error') > 0 then 'fell'
         when strpos(m.md,'piso de datos (la generaci') > 0 then 'floored'
         when length(m.md) < 600 then 'stub' else 'landed' end,
    length(m.md), strpos(m.md,'$') > 0, m.md ~* '(yoy|mom|wow| vs )',
    m.md ~* '(honest|no invent|sin serie|sin hist|no trae|aviso de m)',
    public.agent_data_coverage(j.tenant_id, elem->>'agent_code')
  from public.agent_report_jobs j,
       lateral jsonb_array_elements(j.items) elem,
       lateral (select coalesce(elem->>'result_md','') as md) m
  where j.id = p_job_id and elem->>'agent_code' is not null and elem->>'agent_code' <> 'coo_virtual';
  get diagnostics _n = row_count; return _n;
end $function$;

-- Backfill del tipo en las filas existentes.
update public.agent_quality_scores s
set report_kind = case when j.title ilike '%semanal%' then 'semanal'
                       when j.title ilike '%mensual%' then 'mensual'
                       else lower(j.title) end
from public.agent_report_jobs j
where s.job_id = j.id;

-- La vista separa por report_kind (una fila por agente POR tipo de informe).
drop view if exists public.agent_quality_summary;
create view public.agent_quality_summary with (security_invoker = true) as
select tenant_id, agent_code, report_kind, count(*) runs,
  sum((outcome='landed')::int) landed, sum((outcome='fell')::int) fell,
  sum((outcome='stub')::int) stub, sum((outcome='floored')::int) floored,
  round(avg(mean_len)) avg_len, sum(has_money::int) money_runs, sum(has_compare::int) compare_runs,
  sum(has_method::int) method_runs, bool_or(data_coverage) data_coverage,
  case
    when sum((outcome <> 'landed')::int) = 0
         and sum(has_money::int)=count(*) and sum(has_compare::int)=count(*) and sum(has_method::int)>=count(*)-1 then 'ELITE'
    when sum((outcome <> 'landed')::int) = 0 then 'SOLIDO'
    when sum((outcome='fell')::int) >= 2
         or (sum((outcome='fell')::int) >= 1 and sum((outcome in ('stub','floored'))::int) >= 1) then 'CRITICO'
    when sum((outcome='fell')::int) >= 1 then 'FRAGIL_FIAB'
    else 'FRAGIL_PISO'
  end as klass
from public.agent_quality_scores group by tenant_id, agent_code, report_kind;
