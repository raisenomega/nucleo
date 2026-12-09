-- FEATURE · Agente Web (vendedor_web) — T.1b: Tonos de venta por tenant.
-- SSOT: docs-nucleo/agente-chat.md. Cada tono = nombre + cuándo usarlo (tipo de cliente/situación) +
-- ADN (estilo; editable a mano hoy, destilado por el entrenador en T.2). El Edge inyecta los tonos
-- ACTIVOS y el agente elige según el cliente que le toque. Se FUSIONA con la base de venta núcleo.
-- Lectura: miembros del tenant. Escritura: quien edita Soporte (can_access_module('support','edit')).
create table if not exists public.web_agent_tones (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references public.tenants(id) on delete cascade default current_tenant(),
  name        text not null,
  when_to_use text,
  adn         text,
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  created_by  uuid default auth.uid()
);
alter table public.web_agent_tones enable row level security;
create index if not exists wat_tenant_idx on public.web_agent_tones (tenant_id, created_at desc);

drop policy if exists wat_read on public.web_agent_tones;
create policy wat_read on public.web_agent_tones for select
  using (tenant_id = current_tenant());

drop policy if exists wat_write on public.web_agent_tones;
create policy wat_write on public.web_agent_tones for all
  using (tenant_id = current_tenant() and public.can_access_module('support','edit'))
  with check (tenant_id = current_tenant() and public.can_access_module('support','edit'));
