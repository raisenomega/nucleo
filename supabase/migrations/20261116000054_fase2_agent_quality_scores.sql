-- FASE 2 (calidad de agentes): scorecard DETERMINISTA persistido + baseline de regresión.
-- Ver docs-nucleo/IMPLEMENTACION-CALIDAD-AGENTES-NUCLEO.md §6. SOLO-DUEÑO (como agent_backlog/agent_report).
-- La capa estática (tools/p_rules/graceful) y la del juez (judge_*) se llenan después (P2b/P3): nullable.

create table if not exists public.agent_quality_scores (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  job_id uuid not null references public.agent_report_jobs(id) on delete cascade,
  agent_code text not null,
  run_at timestamptz not null default now(),
  -- capa determinista (salida, por corrida)
  outcome text not null,              -- landed | stub | fell
  mean_len int not null,
  has_money boolean not null,
  has_compare boolean not null,
  has_method boolean not null,
  -- capa estática + cobertura (P2b)
  tools_count int, p_rules int, has_graceful boolean, data_coverage boolean,
  -- capa juez (P3)
  judge_total numeric, judge_json jsonb,
  unique (job_id, agent_code)
);

alter table public.agent_quality_scores enable row level security;

-- Lectura SOLO dueño/superadmin de su tenant. Escritura solo por el RPC SECURITY DEFINER (nada de INSERT directo).
drop policy if exists aqs_owner_read on public.agent_quality_scores;
create policy aqs_owner_read on public.agent_quality_scores
  for select using (tenant_id = current_tenant() and public.is_ceo_or_above());

-- Computa (determinista, en SQL) el scorecard de un job y lo persiste. Idempotente (reemplaza el del job).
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
    (tenant_id, job_id, agent_code, run_at, outcome, mean_len, has_money, has_compare, has_method)
  select j.tenant_id, j.id, elem->>'agent_code', j.created_at,
    case when strpos(m.md, '(error') > 0 then 'fell'
         when length(m.md) < 600 then 'stub' else 'landed' end,
    length(m.md),
    strpos(m.md, '$') > 0,
    m.md ~* '(yoy|mom|wow| vs )',
    m.md ~* '(honest|no invent|sin serie|sin hist|no trae|aviso de m)'
  from public.agent_report_jobs j,
       lateral jsonb_array_elements(j.items) elem,
       lateral (select coalesce(elem->>'result_md','') as md) m
  where j.id = p_job_id
    and elem->>'agent_code' is not null
    and elem->>'agent_code' <> 'coo_virtual';  -- orquestador, no mesa de contenido
  get diagnostics _n = row_count;
  return _n;
end
$function$;

-- Resumen por agente (clasificación ÉLITE/SÓLIDO/FRÁGIL/CRÍTICO) sobre todas sus corridas. Respeta RLS del tenant.
create or replace view public.agent_quality_summary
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
