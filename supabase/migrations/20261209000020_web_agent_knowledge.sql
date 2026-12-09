-- FEATURE · Agente Web (vendedor_web) — Fase B.3: Base de conocimiento (KB.1 Instrucciones).
-- SSOT: docs-nucleo/agente-chat.md §10. Tabla multi-item por tenant; kind extensible
-- (instruction/photo/doc/link) para reusar en KB.2 (fotos) y KB.3 (documentos).
-- Lectura: miembros del tenant. Escritura: quien edita Soporte (can_access_module('support','edit')).

create table if not exists public.web_agent_knowledge (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants(id) on delete cascade default current_tenant(),
  kind       text not null default 'instruction' check (kind in ('instruction','photo','doc','link')),
  title      text,
  content    text,
  file_path  text,
  mime       text,
  size_bytes bigint,
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
alter table public.web_agent_knowledge enable row level security;
create index if not exists wak_tenant_kind_idx on public.web_agent_knowledge (tenant_id, kind, created_at desc);

drop policy if exists wak_read on public.web_agent_knowledge;
create policy wak_read on public.web_agent_knowledge for select
  using (tenant_id = current_tenant());

drop policy if exists wak_write on public.web_agent_knowledge;
create policy wak_write on public.web_agent_knowledge for all
  using (tenant_id = current_tenant() and public.can_access_module('support','edit'))
  with check (tenant_id = current_tenant() and public.can_access_module('support','edit'));
