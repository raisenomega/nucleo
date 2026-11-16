-- FIX: la detección de 'floored' usaba 'piso de datos' (laxo) → falso positivo cuando un agente
-- menciona la frase en su prosa (ej. safety). El marcador preciso es el HEADER único del floor.ts:
-- "piso de datos (la generación completa no estuvo disponible…)". Usamos un prefijo sin acentos.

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
    (tenant_id, job_id, agent_code, run_at, outcome, mean_len, has_money, has_compare, has_method, data_coverage)
  select j.tenant_id, j.id, elem->>'agent_code', j.created_at,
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

-- Reclasifica con el marcador preciso (safety vuelve a 'landed').
update public.agent_quality_scores s
set outcome = case
    when strpos(x.md,'(error') > 0 then 'fell'
    when strpos(x.md,'piso de datos (la generaci') > 0 then 'floored'
    when length(x.md) < 600 then 'stub' else 'landed' end
from (
  select j.id jid, elem->>'agent_code' a, coalesce(elem->>'result_md','') md
  from public.agent_report_jobs j, jsonb_array_elements(j.items) elem
) x
where s.job_id = x.jid and s.agent_code = x.a;
