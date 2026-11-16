-- FASE 3 (COO-Juez): persiste el veredicto cualitativo del Juez sobre una mesa ya medida.
-- La capa determinista (P2) es la espina; esto solo ANOTA (scores 0-5 + veredicto + recomendación).
-- SOLO-DUEÑO. El Juez corre en el Edge (LLM) con el JWT del dueño y llama a este RPC para guardar.

create or replace function public.record_agent_judge(p_job_id uuid, p_agent text, p_total numeric, p_json jsonb)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  update public.agent_quality_scores
  set judge_total = p_total, judge_json = p_json
  where job_id = p_job_id and agent_code = p_agent and tenant_id = current_tenant();
end
$function$;
