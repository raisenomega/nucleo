-- FASE 5 (plataforma): el superadmin ve el performance de los agentes en TODOS los tenants (por negocio/
-- rubro/nicho), no solo el suyo — para comparar el comportamiento de un agente entre negocios. Un ceo de
-- tenant sigue viendo SOLO el suyo. Ver IMPLEMENTACION §9.

-- 1) Scores: el superadmin lee todos los tenants; el ceo, solo el suyo.
drop policy if exists aqs_owner_read on public.agent_quality_scores;
create policy aqs_owner_read on public.agent_quality_scores
  for select using (public.is_superadmin() or (tenant_id = current_tenant() and public.is_ceo_or_above()));

-- 2) record_agent_judge: el superadmin puede anotar el veredicto de cualquier tenant.
create or replace function public.record_agent_judge(p_job_id uuid, p_agent text, p_total numeric, p_json jsonb)
returns void language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not (public.is_ceo_or_above() or public.is_superadmin()) then raise exception 'NOT_AUTHORIZED'; end if;
  update public.agent_quality_scores
  set judge_total = p_total, judge_json = p_json
  where job_id = p_job_id and agent_code = p_agent
    and (public.is_superadmin() or tenant_id = current_tenant());
end $function$;

-- 3) Summary de PLATAFORMA con nombre del negocio (SECURITY DEFINER para resolver tenants.legal_name
--    across tenants, que la RLS de tenants no deja; el gate interno decide superadmin-todos vs ceo-el-suyo).
create or replace function public.get_agent_quality_platform()
returns table(tenant_id uuid, tenant_name text, agent_code text, report_kind text,
  runs bigint, landed bigint, fell bigint, stub bigint, floored bigint, avg_len numeric,
  data_coverage boolean, judge_total numeric, klass text)
language sql stable security definer set search_path to 'public'
as $function$
  select s.tenant_id, t.legal_name, s.agent_code, s.report_kind,
    count(*), sum((s.outcome='landed')::int), sum((s.outcome='fell')::int),
    sum((s.outcome='stub')::int), sum((s.outcome='floored')::int), round(avg(s.mean_len)),
    bool_or(s.data_coverage), round(avg(s.judge_total), 1),
    case
      when sum((s.outcome<>'landed')::int)=0 and sum(s.has_money::int)=count(*) and sum(s.has_compare::int)=count(*) and sum(s.has_method::int)>=count(*)-1 then 'ELITE'
      when sum((s.outcome<>'landed')::int)=0 then 'SOLIDO'
      when sum((s.outcome='fell')::int)>=2 or (sum((s.outcome='fell')::int)>=1 and sum((s.outcome in ('stub','floored'))::int)>=1) then 'CRITICO'
      when sum((s.outcome='fell')::int)>=1 then 'FRAGIL_FIAB'
      else 'FRAGIL_PISO' end
  from public.agent_quality_scores s
  join public.tenants t on t.id = s.tenant_id
  where public.is_superadmin() or (s.tenant_id = current_tenant() and public.is_ceo_or_above())
  group by s.tenant_id, t.legal_name, s.agent_code, s.report_kind;
$function$;
