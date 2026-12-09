-- FEATURE · Agente Web (vendedor_web) — T.3: Sesiones de PRÁCTICA guardadas.
-- SSOT: docs-nucleo/agente-chat.md. El dueño practica en el "celular shell" (IA=cliente, él=vendedor),
-- elige tipo de cliente + tono, y "Guardar conversación" aterriza el hilo COMPLETO en una fila con
-- fecha + editar/eliminar (como las demás sesiones). El ADN se destila aparte y vive en web_agent_tones.
-- Lectura: miembros del tenant. Escritura: quien edita Soporte (can_access_module('support','edit')).
create table if not exists public.web_agent_practice_sessions (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references public.tenants(id) on delete cascade default current_tenant(),
  tone_id      uuid references public.web_agent_tones(id) on delete set null,
  tone_name    text,
  client_type  text,
  title        text,
  transcript   jsonb not null default '[]'::jsonb,
  created_at   timestamptz not null default now(),
  created_by   uuid default auth.uid()
);
alter table public.web_agent_practice_sessions enable row level security;
create index if not exists waps_tenant_idx on public.web_agent_practice_sessions (tenant_id, created_at desc);

drop policy if exists waps_read on public.web_agent_practice_sessions;
create policy waps_read on public.web_agent_practice_sessions for select
  using (tenant_id = current_tenant());

drop policy if exists waps_write on public.web_agent_practice_sessions;
create policy waps_write on public.web_agent_practice_sessions for all
  using (tenant_id = current_tenant() and public.can_access_module('support','edit'))
  with check (tenant_id = current_tenant() and public.can_access_module('support','edit'));
