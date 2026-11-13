-- ============================================================================
-- ECONOMIC AGENT CENTER · Destacar hilos (pin) + feedback de respuestas (Rebanada UX)
--   agent_sessions.pinned + agent_messages.feedback (±1) + RPCs toggle_pin / feedback.
--   El feedback es la señal de aprendizaje (was_correct) y la firma/aceptación para
--   el grafo y CEREBRO más adelante. Gating por current_tenant(); grants explícitos.
-- ============================================================================

begin;

alter table public.agent_sessions add column if not exists pinned boolean not null default false;
alter table public.agent_messages add column if not exists feedback smallint check (feedback in (-1, 1));

create or replace function public.agent_toggle_pin(p_session_id uuid, p_pinned boolean)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _tid uuid := current_tenant();
begin
  if _tid is null then raise exception 'no_tenant'; end if;
  update agent_sessions set pinned = p_pinned where id = p_session_id and tenant_id = _tid;
end;
$fn$;

create or replace function public.agent_feedback(p_message_id uuid, p_value smallint)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _tid uuid := current_tenant();
begin
  if _tid is null then raise exception 'no_tenant'; end if;
  update agent_messages set feedback = p_value where id = p_message_id and tenant_id = _tid;
end;
$fn$;

revoke execute on function public.agent_toggle_pin(uuid, boolean) from anon, public;
revoke execute on function public.agent_feedback(uuid, smallint) from anon, public;
grant execute on function public.agent_toggle_pin(uuid, boolean) to authenticated;
grant execute on function public.agent_feedback(uuid, smallint) to authenticated;

commit;

-- ROLLBACK: drop function if exists public.agent_toggle_pin(uuid, boolean);
--           drop function if exists public.agent_feedback(uuid, smallint);
--           alter table public.agent_sessions drop column if exists pinned;
--           alter table public.agent_messages drop column if exists feedback;
