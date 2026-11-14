-- Agent Backlog · auto-mejora de los agentes (regla global). Cada agente registra bugs/gaps/anomalías/
-- tools faltantes que limitan su performance; el superadmin lo revisa por agente y se repara con Claude.
-- tenant_id NULL = issue de plataforma/código (afecta a todos); con tenant = issue de datos de ese tenant.

create table if not exists public.agent_backlog (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid default current_tenant() references public.tenants(id) on delete cascade,
  agent_code text not null,
  category text not null default 'other',      -- bug | gap | anomaly | data_quality | tool_missing | performance | other
  severity text not null default 'medium',     -- low | medium | high
  scope text not null default 'tenant',         -- tenant | platform
  title text not null,
  precedent text,                               -- qué pasó / qué observó el agente
  location text,                                -- ubicación exacta (tool/RPC/tabla/módulo)
  proposed_fix text,                            -- el fix que el agente declara/pide
  status text not null default 'open',          -- open | in_progress | resolved | dismissed
  source text not null default 'agent',         -- agent | manual
  fingerprint text,                             -- agent_code|lower(title), para dedup de 'open'
  seen_count integer not null default 1,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid
);

alter table public.agent_backlog enable row level security;
drop policy if exists agent_backlog_superadmin on public.agent_backlog;
create policy agent_backlog_superadmin on public.agent_backlog for all
  using (public.is_ceo_or_above()) with check (public.is_ceo_or_above());
drop policy if exists agent_backlog_tenant_read on public.agent_backlog;
create policy agent_backlog_tenant_read on public.agent_backlog for select
  using (tenant_id = public.current_tenant());

-- Registrar (agente o manual): dedup por fingerprint mientras esté 'open' (suma seen_count).
create or replace function public.log_agent_backlog(
  p_agent_code text, p_title text, p_category text default 'other', p_severity text default 'medium',
  p_precedent text default null, p_location text default null, p_proposed_fix text default null,
  p_scope text default 'tenant', p_source text default 'agent')
returns uuid language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant(); _fp text; _id uuid;
begin
  if p_agent_code is null or p_title is null then raise exception 'BAD_INPUT'; end if;
  _fp := p_agent_code || '|' || lower(p_title);
  update public.agent_backlog set seen_count = seen_count + 1, updated_at = now()
    where fingerprint = _fp and status = 'open' and tenant_id is not distinct from _t
    returning id into _id;
  if _id is not null then return _id; end if;
  insert into public.agent_backlog(tenant_id, agent_code, category, severity, scope, title,
    precedent, location, proposed_fix, source, fingerprint, created_by)
  values(_t, p_agent_code, coalesce(p_category,'other'), coalesce(p_severity,'medium'),
    coalesce(p_scope,'tenant'), p_title, p_precedent, p_location, p_proposed_fix,
    coalesce(p_source,'agent'), _fp, auth.uid())
  returning id into _id;
  return _id;
end $$;
revoke all on function public.log_agent_backlog(text,text,text,text,text,text,text,text,text) from public, anon;
grant execute on function public.log_agent_backlog(text,text,text,text,text,text,text,text,text) to authenticated;

-- Leer (solo superadmin): todas las filas, priorizadas por severidad y recencia.
create or replace function public.get_agent_backlog(p_status text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _res jsonb;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'agent_code', agent_code, 'category', category, 'severity', severity, 'scope', scope,
    'title', title, 'precedent', precedent, 'location', location, 'proposed_fix', proposed_fix,
    'status', status, 'source', source, 'seen_count', seen_count, 'tenant_id', tenant_id,
    'created_at', created_at, 'updated_at', updated_at)
    order by case severity when 'high' then 0 when 'medium' then 1 else 2 end, updated_at desc), '[]'::jsonb)
  into _res from public.agent_backlog where (p_status is null or status = p_status);
  return _res;
end $$;
revoke all on function public.get_agent_backlog(text) from public, anon;
grant execute on function public.get_agent_backlog(text) to authenticated;

-- Cambiar estado (solo superadmin).
create or replace function public.set_agent_backlog_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_status not in ('open','in_progress','resolved','dismissed') then raise exception 'BAD_STATUS'; end if;
  update public.agent_backlog set status = p_status, updated_at = now(),
    resolved_at = case when p_status in ('resolved','dismissed') then now() else null end,
    resolved_by = case when p_status in ('resolved','dismissed') then auth.uid() else null end
  where id = p_id;
end $$;
revoke all on function public.set_agent_backlog_status(uuid, text) from public, anon;
grant execute on function public.set_agent_backlog_status(uuid, text) to authenticated;

-- Digest para el PROPIO agente (cierra el loop): cuántos abiertos/en curso tiene y cuáles se
-- resolvieron hace poco, para que se entere de que su reporte fue atendido. Tenant-safe (su tenant
-- + items de plataforma de su mismo agent_code). NO es superadmin: el agente lee lo suyo.
create or replace function public.get_agent_backlog_digest(p_agent_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant(); _res jsonb;
begin
  if _t is null or p_agent_code is null then return '{}'::jsonb; end if;
  select jsonb_build_object(
    'open', count(*) filter (where status='open'),
    'in_progress', count(*) filter (where status='in_progress'),
    'resolved_recent', coalesce(jsonb_agg(jsonb_build_object(
      'title', title, 'proposed_fix', proposed_fix, 'resolved_at', resolved_at)
      order by resolved_at desc) filter (where status='resolved' and resolved_at >= now() - interval '21 days'), '[]'::jsonb)
  ) into _res
  from public.agent_backlog
  where agent_code = p_agent_code and (tenant_id = _t or tenant_id is null);
  return coalesce(_res, '{}'::jsonb);
end $$;
revoke all on function public.get_agent_backlog_digest(text) from public, anon;
grant execute on function public.get_agent_backlog_digest(text) to authenticated;

-- Semilla: los issues ya encontrados en la validación 14-nov (idempotente por fingerprint).
with seed(agent_code, category, severity, scope, title, precedent, location, proposed_fix, source, fingerprint) as (values
  ('vendedor','data_quality','medium','platform','CRM no marca lead convertido al aceptar cotización',
    '72 cotizaciones aceptadas pero 0 leads en estado convertido (Vendedor, 14-nov) — fuga de registro, no de ventas.',
    'leads.status / flujo de aceptación de quotes (generate_quote_from_lead back-linkea customer_id pero no marca conversión)',
    'Al aceptar una cotización ligada a un lead, marcar el lead como convertido (trigger o en el endpoint de aceptación).',
    'manual','vendedor|crm no marca lead convertido al aceptar cotización'),
  ('contador','tool_missing','high','platform','get_payroll_summary revocado → nómina inaccesible para agentes',
    'get_payroll_summary da NOT_AUTHORIZED (revocado de authenticated en migr 355, dato por-empleado sensible); listado pero muerto en Contador/Oficial de Rentas/Treasury.',
    'public.get_payroll_summary (migr 20260808000355) + CONTADOR_TOOLS/OFICIAL_RENTAS_TOOLS',
    'Crear get_payroll_cost_snapshot(p_month) tenant-safe agregado (bruto/neto/patronal/retenido, sin PII) grant authenticated; quitar la tool muerta de los tool-sets.',
    'manual','contador|get_payroll_summary revocado → nómina inaccesible para agentes'),
  ('collector','data_quality','medium','tenant','4 paradas de ruta con cobro pendiente sin cliente ($1,550)',
    'get_ar_aging mostraba field_debt sin dueño; son route_stops pending_collection sin customer_id (tenant Zafacones).',
    'route_stops.customer_id null + pending_collection=true',
    'Vincular esas paradas a cliente en Despachador; agregar validación que impida marcar pending_collection sin customer_id.',
    'manual','collector|4 paradas de ruta con cobro pendiente sin cliente ($1,550)'),
  ('auditor_interno','gap','low','platform','get_audit_findings no detecta saldos de cuenta anómalos',
    'No pescó el Inventario 1130 con saldo acreedor (cuenta de activo en negativo) que Contralor y Contador sí vieron.',
    'public.get_audit_findings',
    'Agregar un check "cuenta con saldo anómalo (activo con saldo acreedor / pasivo deudor)" a get_audit_findings.',
    'manual','auditor_interno|get_audit_findings no detecta saldos de cuenta anómalos'))
insert into public.agent_backlog(agent_code, category, severity, scope, title, precedent, location, proposed_fix, source, fingerprint)
select s.agent_code, s.category, s.severity, s.scope, s.title, s.precedent, s.location, s.proposed_fix, s.source, s.fingerprint
from seed s where not exists (select 1 from public.agent_backlog b where b.fingerprint = s.fingerprint);
