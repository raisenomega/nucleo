-- ============================================================================
-- MESA COLECTIVA · Sesiones reabribles (hilos + carpetas) para el pizarrón A2A
--   board_start_session: crea una sesión de la Mesa Colectiva SIN el gate de
--   catálogo/entitlement de agent_start_turn (migr 007/008) — la Mesa es para
--   TODOS los tenants, no es un agente del catálogo. Reusa agent_sessions /
--   agent_messages / agent_folders → listar, renombrar, mover, fijar, eliminar y
--   carpetas YA funcionan por RLS (tenant), sin cambios. El documento del
--   asistente (conversación + cierre del COO) se guarda con agent_record_reply
--   (ese NO gatea catálogo, solo valida dueño del tenant).
--   Gating por current_tenant(); grants explícitos (anon fail-secure).
-- ============================================================================

begin;

create or replace function public.board_start_session(p_topic text)
 returns uuid language plpgsql security definer set search_path to 'public'
as $fn$
declare _tid uuid := current_tenant(); _sid uuid;
begin
  if _tid is null then raise exception 'no_tenant'; end if;
  if coalesce(btrim(p_topic), '') = '' then raise exception 'empty_topic'; end if;
  insert into agent_sessions (tenant_id, user_id, agent_code, title)
    values (_tid, auth.uid(), 'mesa_colectiva', left(p_topic, 80)) returning id into _sid;
  insert into agent_messages (session_id, tenant_id, role, content) values (_sid, _tid, 'user', p_topic);
  update agent_sessions set last_active_at = now(), message_count = message_count + 1 where id = _sid;
  return _sid;
end;
$fn$;

revoke execute on function public.board_start_session(text) from anon, public;
grant execute on function public.board_start_session(text) to authenticated;

commit;

-- ROLLBACK: drop function if exists public.board_start_session(text);
