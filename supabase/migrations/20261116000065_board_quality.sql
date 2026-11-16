-- ============================================================================
-- MESA COLECTIVA · Calidad en "Rendimiento de Agentes"
--   El veredicto del COO-Juez de la Mesa entra al MISMO scorecard (agent_quality_scores)
--   que los agentes del Informe, para verse en la página solo-dueño junto a los demás.
--   La Mesa NO tiene report job → hacemos job_id nullable y agregamos record_board_quality,
--   que inserta una fila con agent_code='mesa_colectiva', report_kind='mesa', job_id=null.
--   get_agent_quality_platform / agent_quality_summary ya agregan por agent_code+report_kind,
--   así que la Mesa aparece sola, sin tocar la vista. RLS solo-dueño ya aplica.
-- ============================================================================

begin;

-- 1) job_id nullable: el Informe sigue pasando un job real; la Mesa usa null (varias filas null conviven).
alter table public.agent_quality_scores alter column job_id drop not null;

-- 2) RPC: puntúa una corrida de la Mesa. Lee el doc consolidado ('mesa-board') para la capa determinista
--    y guarda el veredicto del COO-Juez (judge_total/json). Gate solo-dueño (como el resto del scorecard).
create or replace function public.record_board_quality(p_session_id uuid, p_total numeric, p_json jsonb)
returns void language plpgsql security definer set search_path to 'public'
as $function$
declare _tid uuid; _md text;
begin
  if not (public.is_ceo_or_above() or public.is_superadmin()) then raise exception 'NOT_AUTHORIZED'; end if;
  select tenant_id into _tid from public.agent_sessions where id = p_session_id;
  if _tid is null then raise exception 'SESSION_NOT_FOUND'; end if;
  if not public.is_superadmin() and _tid <> current_tenant() then raise exception 'NOT_AUTHORIZED'; end if;
  select content into _md from public.agent_messages
    where session_id = p_session_id and model = 'mesa-board' order by created_at desc limit 1;
  _md := coalesce(_md, '');
  insert into public.agent_quality_scores
    (tenant_id, job_id, agent_code, run_at, report_kind, outcome, mean_len, has_money, has_compare, has_method, data_coverage, judge_total, judge_json)
  values (_tid, null, 'mesa_colectiva', now(), 'mesa',
    case when length(_md) < 600 then 'stub' else 'landed' end,
    length(_md), strpos(_md,'$') > 0, _md ~* '(yoy|mom|wow| vs )',
    _md ~* '(honest|no invent|sin serie|sin hist|no trae|aviso de m)',
    null, p_total, p_json);
end $function$;

revoke execute on function public.record_board_quality(uuid, numeric, jsonb) from anon, public;
grant execute on function public.record_board_quality(uuid, numeric, jsonb) to authenticated;

commit;

-- ROLLBACK: drop function if exists public.record_board_quality(uuid, numeric, jsonb);
--   (job_id vuelve a not null solo si no hay filas de Mesa: delete ... where agent_code='mesa_colectiva'; luego alter ... set not null.)
