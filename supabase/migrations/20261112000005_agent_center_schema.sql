-- ============================================================================
-- ECONOMIC AGENT CENTER · Fundación de datos (Rebanada 3)
--   Diseño: docs-nucleo/AGENTES-NUCLEO-FUENTE-VERDAD.md §5 + Economic_agente_center.md §7.1
--   8 tablas: catálogo (platform) + entitlements/sesiones/mensajes/acciones/a2a/knowledge
--   (tenant, RLS por current_tenant()) + global_knowledge (platform, anónimo → CEREBRO).
--   Helpers NÚCLEO reales: current_tenant(), is_superadmin(), is_ceo_or_above().
--   Las escrituras de datos irán por RPC definer en rebanadas siguientes (R5+).
-- ============================================================================

begin;

-- 1) Catálogo maestro de agentes (platform-level; los 21 se seedean en la migr 006).
create table if not exists public.agents_catalog (
  code text primary key,
  name_es text not null,
  name_en text not null,
  mesa text not null check (mesa in ('finanzas_fiscal','comercial','operaciones','compliance','inteligencia')),
  description_es text not null,
  persona text not null default '',
  model_tier text not null default 'sonnet' check (model_tier in ('haiku','sonnet','opus')),
  pricing_monthly numeric not null default 0,
  bundle_tier text[] not null default '{}',
  dependencies text[] not null default '{}',
  icon text,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.agents_catalog enable row level security;
drop policy if exists agents_catalog_read on public.agents_catalog;
create policy agents_catalog_read on public.agents_catalog for select using (true);
drop policy if exists agents_catalog_admin on public.agents_catalog;
create policy agents_catalog_admin on public.agents_catalog for all using (is_superadmin());
create index if not exists idx_agents_catalog_mesa on public.agents_catalog(mesa, sort_order);

-- 2) Entitlements por tenant (qué agentes tiene activos). Superadmin escribe, tenant lee los suyos.
create table if not exists public.agent_entitlements (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  agent_code text not null references public.agents_catalog(code),
  activated_at timestamptz not null default now(),
  activated_by uuid references auth.users(id),
  expires_at timestamptz,
  active boolean not null default true,
  stripe_subscription_item_id text,
  notes text,
  unique (tenant_id, agent_code)
);
alter table public.agent_entitlements enable row level security;
drop policy if exists agent_entitlements_read on public.agent_entitlements;
create policy agent_entitlements_read on public.agent_entitlements for select using (tenant_id = current_tenant());
drop policy if exists agent_entitlements_admin on public.agent_entitlements;
create policy agent_entitlements_admin on public.agent_entitlements for all using (is_superadmin());
create index if not exists idx_agent_entitlements_tenant on public.agent_entitlements(tenant_id, active);

-- 3) Sesiones de chat por agente.
create table if not exists public.agent_sessions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid references auth.users(id),
  agent_code text not null references public.agents_catalog(code),
  title text,
  started_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  message_count int not null default 0,
  cost_usd_total numeric not null default 0,
  archived boolean not null default false
);
alter table public.agent_sessions enable row level security;
drop policy if exists agent_sessions_tenant on public.agent_sessions;
create policy agent_sessions_tenant on public.agent_sessions for all using (tenant_id = current_tenant());
create index if not exists idx_agent_sessions_tenant on public.agent_sessions(tenant_id, last_active_at desc);

-- 4) Mensajes del chat (incluye tool_calls y a2a_calls para trazabilidad).
create table if not exists public.agent_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.agent_sessions(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  role text not null check (role in ('user','assistant','tool','system')),
  content text,
  tool_calls jsonb,
  tool_results jsonb,
  a2a_calls jsonb,
  tokens_in int,
  tokens_out int,
  cost_usd numeric,
  model text,
  created_at timestamptz not null default now()
);
alter table public.agent_messages enable row level security;
drop policy if exists agent_messages_tenant on public.agent_messages;
create policy agent_messages_tenant on public.agent_messages for all using (tenant_id = current_tenant());
create index if not exists idx_agent_messages_session on public.agent_messages(session_id, created_at);

-- 5) Acciones ejecutadas (audit trail + workflow de aprobación). Approve solo ceo/coo+.
create table if not exists public.agent_actions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  session_id uuid references public.agent_sessions(id) on delete set null,
  message_id uuid references public.agent_messages(id) on delete set null,
  agent_code text not null references public.agents_catalog(code),
  action_type text not null,
  action_params jsonb not null default '{}',
  action_result jsonb,
  confidence numeric,
  requires_approval boolean not null default false,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  rejected_at timestamptz,
  rejected_reason text,
  executed_at timestamptz,
  status text not null default 'pending' check (status in ('pending','approved','rejected','executed','failed')),
  created_at timestamptz not null default now()
);
alter table public.agent_actions enable row level security;
drop policy if exists agent_actions_tenant on public.agent_actions;
create policy agent_actions_tenant on public.agent_actions for select using (tenant_id = current_tenant());
drop policy if exists agent_actions_approve on public.agent_actions;
create policy agent_actions_approve on public.agent_actions for update using (tenant_id = current_tenant() and is_ceo_or_above());
create index if not exists idx_agent_actions_tenant on public.agent_actions(tenant_id, status, created_at desc);

-- 6) Agent-to-Agent calls (log de orquestación).
create table if not exists public.agent_a2a_calls (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  session_id uuid references public.agent_sessions(id) on delete set null,
  from_agent text not null references public.agents_catalog(code),
  to_agent text not null references public.agents_catalog(code),
  question text not null,
  response text,
  tokens_total int,
  cost_usd numeric,
  latency_ms int,
  created_at timestamptz not null default now()
);
alter table public.agent_a2a_calls enable row level security;
drop policy if exists agent_a2a_tenant on public.agent_a2a_calls;
create policy agent_a2a_tenant on public.agent_a2a_calls for all using (tenant_id = current_tenant());
create index if not exists idx_agent_a2a_tenant on public.agent_a2a_calls(tenant_id, created_at desc);

-- 7) Knowledge por tenant (aprendizaje del agente; confidence 0→1).
create table if not exists public.agent_knowledge (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  agent_code text not null references public.agents_catalog(code),
  rule_text text not null,
  confidence numeric not null default 0.5 check (confidence between 0 and 1),
  evidence_count int not null default 0,
  last_used_at timestamptz,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.agent_knowledge enable row level security;
drop policy if exists agent_knowledge_tenant on public.agent_knowledge;
create policy agent_knowledge_tenant on public.agent_knowledge for all using (tenant_id = current_tenant());
create index if not exists idx_agent_knowledge_tenant on public.agent_knowledge(tenant_id, agent_code, archived);

-- 8) Global knowledge (platform-level, cross-tenant ANONIMIZADO → puente a CEREBRO/Benchmark).
create table if not exists public.agent_global_knowledge (
  id uuid primary key default gen_random_uuid(),
  vertical text not null,
  pattern_text text not null,
  support_count int not null default 1,
  confidence numeric not null default 0.5 check (confidence between 0 and 1),
  updated_at timestamptz not null default now()
);
alter table public.agent_global_knowledge enable row level security;
drop policy if exists agent_global_read on public.agent_global_knowledge;
create policy agent_global_read on public.agent_global_knowledge for select using (true);
drop policy if exists agent_global_admin on public.agent_global_knowledge;
create policy agent_global_admin on public.agent_global_knowledge for all using (is_superadmin());
create index if not exists idx_agent_global_vertical on public.agent_global_knowledge(vertical);

-- Grants: lectura para authenticated (RLS filtra filas). Escritura va por RPC definer (R5+).
grant select on public.agents_catalog, public.agent_entitlements, public.agent_sessions,
  public.agent_messages, public.agent_actions, public.agent_a2a_calls, public.agent_knowledge,
  public.agent_global_knowledge to authenticated;

commit;

-- ROLLBACK (pegar aparte para revertir; NO es parte de esta migración):
--   drop table if exists public.agent_global_knowledge, public.agent_knowledge, public.agent_a2a_calls,
--     public.agent_actions, public.agent_messages, public.agent_sessions, public.agent_entitlements,
--     public.agents_catalog cascade;
