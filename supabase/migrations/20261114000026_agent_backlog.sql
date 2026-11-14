-- Agent Backlog · auto-mejora de los agentes (regla global, SOLO dueño). Cada agente registra lo que
-- lo limita (bug/gap/anomalía/tool faltante/lo que le gustaría tener); el dueño lo revisa por agente y
-- se repara con Claude. Ciclo: pendiente → en_revision → fix_sometido → solucionado → cerrado.
-- tenant_id NULL = issue de plataforma/código (afecta a todos); con tenant = dato de ese tenant.

create table if not exists public.agent_backlog (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid default current_tenant() references public.tenants(id) on delete cascade,
  agent_code text not null,
  category text not null default 'other',       -- bug | gap | anomaly | data_quality | tool_missing | performance | other
  severity text not null default 'medium',      -- low | medium | high
  scope text not null default 'tenant',          -- tenant | platform
  title text not null,
  task_context text,                             -- qué tarea hacía el agente cuando lo detectó
  precedent text,                                -- qué pasó / qué encontró y notó
  location text,                                 -- ubicación exacta (tool/RPC/tabla/módulo)
  proposed_fix text,                             -- el fix que el agente declara/pide
  wish text,                                     -- lo que le gustaría tener o poder alcanzar
  status text not null default 'pendiente',      -- pendiente | en_revision | fix_sometido | solucionado | cerrado
  source text not null default 'agent',          -- agent | manual
  fingerprint text,                              -- agent_code|lower(title), para dedup de activos
  seen_count integer not null default 1,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid
);

alter table public.agent_backlog enable row level security;
drop policy if exists agent_backlog_owner on public.agent_backlog;
create policy agent_backlog_owner on public.agent_backlog for all
  using (public.is_ceo_or_above()) with check (public.is_ceo_or_above());

-- Registrar (agente o manual): dedup por fingerprint mientras siga activo (suma seen_count).
create or replace function public.log_agent_backlog(
  p_agent_code text, p_title text, p_category text default 'other', p_severity text default 'medium',
  p_precedent text default null, p_location text default null, p_proposed_fix text default null,
  p_scope text default 'tenant', p_source text default 'agent', p_task_context text default null, p_wish text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant(); _fp text; _id uuid;
begin
  if p_agent_code is null or p_title is null then raise exception 'BAD_INPUT'; end if;
  _fp := p_agent_code || '|' || lower(p_title);
  update public.agent_backlog set seen_count = seen_count + 1, updated_at = now()
    where fingerprint = _fp and status in ('pendiente','en_revision') and tenant_id is not distinct from _t
    returning id into _id;
  if _id is not null then return _id; end if;
  insert into public.agent_backlog(tenant_id, agent_code, category, severity, scope, title,
    task_context, precedent, location, proposed_fix, wish, source, fingerprint, created_by)
  values(_t, p_agent_code, coalesce(p_category,'other'), coalesce(p_severity,'medium'),
    coalesce(p_scope,'tenant'), p_title, p_task_context, p_precedent, p_location, p_proposed_fix, p_wish,
    coalesce(p_source,'agent'), _fp, auth.uid())
  returning id into _id;
  return _id;
end $$;
revoke all on function public.log_agent_backlog(text,text,text,text,text,text,text,text,text,text,text) from public, anon;
grant execute on function public.log_agent_backlog(text,text,text,text,text,text,text,text,text,text,text) to authenticated;

-- Leer (solo dueño): todas las filas con su detalle completo, priorizadas por severidad y recencia.
create or replace function public.get_agent_backlog(p_status text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _res jsonb;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'agent_code', agent_code, 'category', category, 'severity', severity, 'scope', scope,
    'title', title, 'task_context', task_context, 'precedent', precedent, 'location', location,
    'proposed_fix', proposed_fix, 'wish', wish, 'status', status, 'source', source,
    'seen_count', seen_count, 'tenant_id', tenant_id, 'created_at', created_at, 'updated_at', updated_at)
    order by case severity when 'high' then 0 when 'medium' then 1 else 2 end, updated_at desc), '[]'::jsonb)
  into _res from public.agent_backlog where (p_status is null or status = p_status);
  return _res;
end $$;
revoke all on function public.get_agent_backlog(text) from public, anon;
grant execute on function public.get_agent_backlog(text) to authenticated;

-- Cambiar estado (solo dueño): pendiente | en_revision | fix_sometido | solucionado | cerrado.
create or replace function public.set_agent_backlog_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_status not in ('pendiente','en_revision','fix_sometido','solucionado','cerrado') then raise exception 'BAD_STATUS'; end if;
  update public.agent_backlog set status = p_status, updated_at = now(),
    resolved_at = case when p_status in ('solucionado','cerrado') then now() else null end,
    resolved_by = case when p_status in ('solucionado','cerrado') then auth.uid() else null end
  where id = p_id;
end $$;
revoke all on function public.set_agent_backlog_status(uuid, text) from public, anon;
grant execute on function public.set_agent_backlog_status(uuid, text) to authenticated;

-- Digest para el PROPIO agente (cierra el loop): qué tiene pendiente, qué está en reparación (fix
-- sometido) y qué le resolvieron hace poco → se entera de que su grito fue atendido. Tenant-safe.
create or replace function public.get_agent_backlog_digest(p_agent_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant(); _res jsonb;
begin
  if _t is null or p_agent_code is null then return '{}'::jsonb; end if;
  select jsonb_build_object(
    'pending', count(*) filter (where status in ('pendiente','en_revision')),
    'fixing', count(*) filter (where status = 'fix_sometido'),
    'resolved_recent', coalesce(jsonb_agg(jsonb_build_object('title', title, 'proposed_fix', proposed_fix, 'resolved_at', resolved_at)
      order by resolved_at desc) filter (where status in ('solucionado','cerrado') and resolved_at >= now() - interval '21 days'), '[]'::jsonb)
  ) into _res
  from public.agent_backlog
  where agent_code = p_agent_code and (tenant_id = _t or tenant_id is null);
  return coalesce(_res, '{}'::jsonb);
end $$;
revoke all on function public.get_agent_backlog_digest(text) from public, anon;
grant execute on function public.get_agent_backlog_digest(text) to authenticated;

-- Semilla: los issues ya encontrados en la validación 14-nov (idempotente por fingerprint, status pendiente).
with seed(agent_code, category, severity, scope, title, task_context, precedent, location, proposed_fix, wish, source, fingerprint) as (values
  ('vendedor','data_quality','medium','platform','CRM no marca lead convertido al aceptar cotización',
    'Reportando el pipeline de ventas ("¿cómo va mi pipeline?").',
    '72 cotizaciones aceptadas pero 0 leads en estado convertido — fuga de registro, no de ventas.',
    'leads.status / flujo de aceptación de quotes (generate_quote_from_lead back-linkea customer_id pero no marca conversión)',
    'Al aceptar una cotización ligada a un lead, marcar el lead como convertido (trigger o en el endpoint de aceptación).',
    'Poder medir conversión real sin discrepancia entre CRM y cotizaciones.','manual','vendedor|crm no marca lead convertido al aceptar cotización'),
  ('contador','tool_missing','high','platform','get_payroll_summary revocado → nómina inaccesible para agentes',
    'Intentando responder "¿me alcanza la caja para la nómina?" / preparar planilla de retención.',
    'get_payroll_summary da NOT_AUTHORIZED (revocado de authenticated en migr 355, dato por-empleado sensible); listado pero muerto en Contador/Oficial/Treasury.',
    'public.get_payroll_summary (migr 20260808000355) + CONTADOR_TOOLS/OFICIAL_RENTAS_TOOLS',
    'Crear get_payroll_cost_snapshot(p_month) tenant-safe agregado (bruto/neto/patronal/retenido, sin PII) grant authenticated; quitar la tool muerta.',
    'Acceder al costo de nómina agregado para cobertura y planillas de retención, sin exponer PII por empleado.','manual','contador|get_payroll_summary revocado → nómina inaccesible para agentes'),
  ('collector','data_quality','medium','tenant','4 paradas de ruta con cobro pendiente sin cliente ($1,550)',
    'Listando la cartera ("¿quién me debe dinero?").',
    'get_ar_aging mostraba field_debt sin dueño; son route_stops pending_collection sin customer_id (tenant Zafacones).',
    'route_stops.customer_id null + pending_collection=true',
    'Vincular esas paradas a cliente en Despachador; validación que impida pending_collection sin customer_id.',
    'Atribuir el 100% de la cartera de campo a un cliente para poder priorizar el cobro.','manual','collector|4 paradas de ruta con cobro pendiente sin cliente ($1,550)'),
  ('auditor_interno','gap','low','platform','get_audit_findings no detecta saldos de cuenta anómalos',
    'Corriendo la auditoría de 90 días.',
    'No pescó el Inventario 1130 con saldo acreedor (cuenta de activo en negativo) que Contralor y Contador sí vieron.',
    'public.get_audit_findings',
    'Agregar un check "cuenta con saldo anómalo (activo con saldo acreedor / pasivo deudor)" a get_audit_findings.',
    'Detectar saldos de cuenta anómalos para ser consistente con Contralor/Contador.','manual','auditor_interno|get_audit_findings no detecta saldos de cuenta anómalos'))
insert into public.agent_backlog(agent_code, category, severity, scope, title, task_context, precedent, location, proposed_fix, wish, source, fingerprint)
select s.agent_code, s.category, s.severity, s.scope, s.title, s.task_context, s.precedent, s.location, s.proposed_fix, s.wish, s.source, s.fingerprint
from seed s where not exists (select 1 from public.agent_backlog b where b.fingerprint = s.fingerprint);
