-- ============================================================================
-- ECONOMIC AGENT CENTER · Carpetas de hilos (Rebanada UX)
--   agent_folders (por tenant/agente) + agent_sessions.folder_id + RPCs crear/mover.
--   Gating por current_tenant(); grants explícitos (anon fail-secure).
-- ============================================================================

begin;

create table if not exists public.agent_folders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  agent_code text not null references public.agents_catalog(code),
  name text not null,
  created_at timestamptz not null default now()
);
alter table public.agent_folders enable row level security;
drop policy if exists agent_folders_tenant on public.agent_folders;
create policy agent_folders_tenant on public.agent_folders for all using (tenant_id = current_tenant());
create index if not exists idx_agent_folders_tenant on public.agent_folders(tenant_id, agent_code);

alter table public.agent_sessions add column if not exists folder_id uuid references public.agent_folders(id) on delete set null;

grant select on public.agent_folders to authenticated;

create or replace function public.agent_create_folder(p_agent_code text, p_name text)
 returns uuid language plpgsql security definer set search_path to 'public'
as $fn$
declare _tid uuid := current_tenant(); _id uuid;
begin
  if _tid is null then raise exception 'no_tenant'; end if;
  insert into agent_folders (tenant_id, agent_code, name) values (_tid, p_agent_code, left(p_name, 60)) returning id into _id;
  return _id;
end;
$fn$;

create or replace function public.agent_move_session(p_session_id uuid, p_folder_id uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _tid uuid := current_tenant();
begin
  if _tid is null then raise exception 'no_tenant'; end if;
  update agent_sessions set folder_id = p_folder_id where id = p_session_id and tenant_id = _tid;
end;
$fn$;

revoke execute on function public.agent_create_folder(text, text) from anon, public;
revoke execute on function public.agent_move_session(uuid, uuid) from anon, public;
grant execute on function public.agent_create_folder(text, text) to authenticated;
grant execute on function public.agent_move_session(uuid, uuid) to authenticated;

commit;

-- ROLLBACK: alter table public.agent_sessions drop column if exists folder_id;
--           drop function if exists public.agent_create_folder(text, text);
--           drop function if exists public.agent_move_session(uuid, uuid);
--           drop table if exists public.agent_folders;
