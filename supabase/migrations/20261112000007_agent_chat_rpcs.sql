-- ============================================================================
-- ECONOMIC AGENT CENTER · RPCs de chat (Rebanada 5)
--   Las escrituras de sesión/mensaje van por RPC SECURITY DEFINER (regla SSOT §4).
--   agent_start_turn: verifica entitlement + crea/valida sesión + inserta el turno del
--     usuario + devuelve persona/modelo/historial para que la Edge Function llame a la IA.
--   agent_record_reply: inserta la respuesta del asistente y actualiza contadores.
--   Gating por current_tenant(); nunca cruza tenants. Grants explícitos (anon fail-secure).
-- ============================================================================

begin;

create or replace function public.agent_start_turn(p_agent_code text, p_session_id uuid, p_user_text text)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
declare
  _tid uuid := current_tenant();
  _sid uuid; _name text; _desc text; _tier text; _persona text; _history jsonb;
begin
  if _tid is null then raise exception 'no_tenant'; end if;
  if not exists (select 1 from agent_entitlements where tenant_id = _tid and agent_code = p_agent_code and active) then
    raise exception 'agent_not_entitled';
  end if;
  select name_es, description_es, model_tier, persona into _name, _desc, _tier, _persona
    from agents_catalog where code = p_agent_code and active;
  if _name is null then raise exception 'agent_unknown'; end if;

  if p_session_id is null then
    insert into agent_sessions (tenant_id, user_id, agent_code) values (_tid, auth.uid(), p_agent_code) returning id into _sid;
  else
    select id into _sid from agent_sessions where id = p_session_id and tenant_id = _tid;
    if _sid is null then raise exception 'session_not_found'; end if;
  end if;

  insert into agent_messages (session_id, tenant_id, role, content) values (_sid, _tid, 'user', p_user_text);
  update agent_sessions set last_active_at = now(), message_count = message_count + 1 where id = _sid;

  select coalesce(jsonb_agg(jsonb_build_object('role', r.role, 'content', r.content) order by r.created_at), '[]'::jsonb)
    into _history
    from (select role, content, created_at from agent_messages
          where session_id = _sid and role in ('user','assistant') order by created_at desc limit 10) r;

  return jsonb_build_object('session_id', _sid, 'name', _name, 'description', _desc,
    'model_tier', _tier, 'persona', _persona, 'history', _history);
end;
$fn$;

create or replace function public.agent_record_reply(p_session_id uuid, p_text text, p_model text,
  p_tokens_in int, p_tokens_out int, p_cost numeric)
 returns uuid language plpgsql security definer set search_path to 'public'
as $fn$
declare _tid uuid := current_tenant(); _st uuid; _mid uuid;
begin
  if _tid is null then raise exception 'no_tenant'; end if;
  select tenant_id into _st from agent_sessions where id = p_session_id;
  if _st is null or _st <> _tid then raise exception 'session_not_found'; end if;
  insert into agent_messages (session_id, tenant_id, role, content, model, tokens_in, tokens_out, cost_usd)
    values (p_session_id, _tid, 'assistant', p_text, p_model, p_tokens_in, p_tokens_out, p_cost)
    returning id into _mid;
  update agent_sessions set last_active_at = now(), message_count = message_count + 1,
    cost_usd_total = cost_usd_total + coalesce(p_cost, 0) where id = p_session_id;
  return _mid;
end;
$fn$;

revoke execute on function public.agent_start_turn(text, uuid, text) from anon, public;
revoke execute on function public.agent_record_reply(uuid, text, text, int, int, numeric) from anon, public;
grant execute on function public.agent_start_turn(text, uuid, text) to authenticated;
grant execute on function public.agent_record_reply(uuid, text, text, int, int, numeric) to authenticated;

commit;

-- ROLLBACK:
--   drop function if exists public.agent_start_turn(text, uuid, text);
--   drop function if exists public.agent_record_reply(uuid, text, text, int, int, numeric);
