-- FASE 2b (calidad de agentes): señal de COBERTURA DE DATO (eje 2). Distingue "no hay dato"
-- (trabajo del operador) de "agente malo". Calibrado para los dominios con gap conocido; el resto
-- asume data core (ingresos/rutas/GL/empleados) presente. Ver IMPLEMENTACION §7 (Lever 4).

create or replace function public.agent_data_coverage(p_tenant uuid, p_agent text)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $function$
  select case p_agent
    when 'geopolitica'      then exists(select 1 from public.vendor_bills     where tenant_id = p_tenant)
    when 'procurement'      then exists(select 1 from public.vendor_bills     where tenant_id = p_tenant)
    when 'customer_success' then exists(select 1 from public.customer_reviews where tenant_id = p_tenant)
    when 'ma_valuation'     then exists(select 1 from public.tenant_assets    where tenant_id = p_tenant)
    when 'aduanas_pr'       then false          -- advisory, 0 tools de dato: sin manifiestos propios
    when 'legal_pr'         then null::boolean  -- advisory, no depende de dato del tenant
    else true                                   -- resto: data core presente
  end;
$function$;

-- record_agent_quality ahora puebla data_coverage (patrón idéntico, + una columna).
create or replace function public.record_agent_quality(p_job_id uuid)
returns int
language plpgsql
security definer
set search_path to 'public'
as $function$
declare _n int; _tenant uuid;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  select tenant_id into _tenant from public.agent_report_jobs where id = p_job_id;
  if _tenant is null then raise exception 'JOB_NOT_FOUND'; end if;
  if _tenant <> current_tenant() then raise exception 'NOT_AUTHORIZED'; end if;
  delete from public.agent_quality_scores where job_id = p_job_id;
  insert into public.agent_quality_scores
    (tenant_id, job_id, agent_code, run_at, outcome, mean_len, has_money, has_compare, has_method, data_coverage)
  select j.tenant_id, j.id, elem->>'agent_code', j.created_at,
    case when strpos(m.md, '(error') > 0 then 'fell'
         when length(m.md) < 600 then 'stub' else 'landed' end,
    length(m.md),
    strpos(m.md, '$') > 0,
    m.md ~* '(yoy|mom|wow| vs )',
    m.md ~* '(honest|no invent|sin serie|sin hist|no trae|aviso de m)',
    public.agent_data_coverage(j.tenant_id, elem->>'agent_code')
  from public.agent_report_jobs j,
       lateral jsonb_array_elements(j.items) elem,
       lateral (select coalesce(elem->>'result_md','') as md) m
  where j.id = p_job_id
    and elem->>'agent_code' is not null
    and elem->>'agent_code' <> 'coo_virtual';
  get diagnostics _n = row_count;
  return _n;
end
$function$;

-- Backfill de las filas ya persistidas (las 3 corridas base).
update public.agent_quality_scores s
set data_coverage = public.agent_data_coverage(s.tenant_id, s.agent_code);

-- La vista resumen expone la cobertura por agente.
-- drop+create (NO "or replace"): la columna nueva cambia el orden y CoR no lo permite (42P16).
drop view if exists public.agent_quality_summary;
create view public.agent_quality_summary
with (security_invoker = true) as
select tenant_id, agent_code,
  count(*) runs,
  sum((outcome = 'landed')::int) landed,
  sum((outcome = 'fell')::int) fell,
  sum((outcome = 'stub')::int) stub,
  round(avg(mean_len)) avg_len,
  sum(has_money::int) money_runs,
  sum(has_compare::int) compare_runs,
  sum(has_method::int) method_runs,
  bool_or(data_coverage) data_coverage,
  case
    when sum((outcome <> 'landed')::int) = 0
         and sum(has_money::int) = count(*) and sum(has_compare::int) = count(*)
         and sum(has_method::int) >= count(*) - 1 then 'ELITE'
    when sum((outcome <> 'landed')::int) = 0 then 'SOLIDO'
    when sum((outcome = 'fell')::int) = 0 and sum((outcome = 'stub')::int) > 0 then 'FRAGIL_PISO'
    when sum((outcome = 'landed')::int) >= count(*) - 1 then 'FRAGIL_FIAB'
    else 'CRITICO'
  end as klass
from public.agent_quality_scores
group by tenant_id, agent_code;
