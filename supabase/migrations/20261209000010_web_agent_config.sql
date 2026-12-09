-- FEATURE · Agente Web (vendedor_web) — Fase B: Identidad por tenant (nombre + foto).
-- SSOT: docs-nucleo/agente-chat.md. Config 1-fila por tenant; la foto vive en el bucket brand
-- ({tenant}/agent-avatar.*, ya con RLS por carpeta=tenant). Lectura: miembros del tenant (para la UI).
-- Escritura: quien edita Soporte (can_access_module('support','edit')) vía RPC security definer.

create table if not exists public.web_agent_config (
  tenant_id    uuid primary key references public.tenants(id) on delete cascade default current_tenant(),
  display_name text,
  avatar_path  text,
  updated_at   timestamptz not null default now(),
  updated_by   uuid default auth.uid()
);
alter table public.web_agent_config enable row level security;

drop policy if exists wac_read on public.web_agent_config;
create policy wac_read on public.web_agent_config for select
  using (tenant_id = current_tenant());

-- Guardar identidad (upsert). Gate: edición de Soporte. tenant/updated_by resueltos server-side.
create or replace function public.save_web_agent_identity(p_display_name text, p_avatar_path text)
 returns void language plpgsql security definer set search_path = public as $fn$
begin
  if not public.can_access_module('support','edit') then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.web_agent_config (tenant_id, display_name, avatar_path, updated_at, updated_by)
    values (current_tenant(), nullif(trim(coalesce(p_display_name,'')),''), nullif(trim(coalesce(p_avatar_path,'')),''), now(), auth.uid())
  on conflict (tenant_id) do update set
    display_name = excluded.display_name, avatar_path = excluded.avatar_path,
    updated_at = now(), updated_by = auth.uid();
end $fn$;
grant execute on function public.save_web_agent_identity(text, text) to authenticated;
