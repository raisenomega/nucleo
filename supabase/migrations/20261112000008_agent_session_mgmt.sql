-- ============================================================================
-- ECONOMIC AGENT CENTER · Gestión de hilos (Rebanada UX)
--   Auto-título del hilo (desde el 1er mensaje) + renombrar + eliminar.
--   Reemplaza agent_start_turn (migr 007) para fijar el title al crear la sesión.
--   Gating por current_tenant(); grants explícitos (anon fail-secure).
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
    insert into agent_sessions (tenant_id, user_id, agent_code, title)
      values (_tid, auth.uid(), p_agent_code, left(p_user_text, 60)) returning id into _sid;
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

create or replace function public.agent_rename_session(p_session_id uuid, p_title text)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _tid uuid := current_tenant();
begin
  if _tid is null then raise exception 'no_tenant'; end if;
  update agent_sessions set title = nullif(left(p_title, 80), '') where id = p_session_id and tenant_id = _tid;
end;
$fn$;

create or replace function public.agent_delete_session(p_session_id uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _tid uuid := current_tenant();
begin
  if _tid is null then raise exception 'no_tenant'; end if;
  delete from agent_sessions where id = p_session_id and tenant_id = _tid;
end;
$fn$;

revoke execute on function public.agent_rename_session(uuid, text) from anon, public;
revoke execute on function public.agent_delete_session(uuid) from anon, public;
grant execute on function public.agent_rename_session(uuid, text) to authenticated;
grant execute on function public.agent_delete_session(uuid) to authenticated;

commit;

-- ROLLBACK: drop function if exists public.agent_rename_session(uuid, text);
--           drop function if exists public.agent_delete_session(uuid);
--   (agent_start_turn: re-aplicar la versión de migr 007 para quitar el auto-título.)
