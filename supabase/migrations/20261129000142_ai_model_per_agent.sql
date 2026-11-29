-- MODELO POR-AGENTE (lever 5 de la misión −85%): cada agente puede correr en el modelo más barato
-- que pase su validación 1×1 (Haiku floor / Sonnet standard / Opus premium opcional), en vez de un solo
-- modelo para los 21. DOS capas:
--   1) agent_model_policy  = recomendación GLOBAL 1×1 (tier + modelo + razón). Solo referencia para la UI.
--   2) tenant_agent_model  = override EXPLÍCITO por-tenant. Es LO ÚNICO que lee el Edge.
-- Resolución en el Edge: override[agente] ?? modelo-del-tenant. Vacío = modelo único de hoy → ZAFACONES
-- RAMOS (y todo tenant) sigue IDÉNTICO hasta que el dueño aplique. Nada auto-aplica. Solo modelos con
-- caché (nunca claude-sonnet-5, que no cachea / puede dar 400).

begin;

-- ===== 1) Política global 1×1: tier + modelo recomendado + razón, por agente =====
create table if not exists public.agent_model_policy (
  agent_code text primary key,
  tier text not null check (tier in ('floor','standard','premium')),
  recommended_model text not null,
  rationale text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.agent_model_policy enable row level security; -- sin policy: solo via RPC SECURITY DEFINER

insert into public.agent_model_policy(agent_code, tier, recommended_model, rationale) values
  -- FLOOR (Haiku 5.5): deterministas — el cómputo lo hace la RPC, el agente narra/prioriza
  ('treasury','floor','claude-haiku-5-5','Narra posición de caja/liquidez/runway; el cómputo es de RPC deterministas.'),
  ('collector','floor','claude-haiku-5-5','Narra el aging y prioriza por monto×mora; la cartera sale determinista de SQL.'),
  ('inventario','floor','claude-haiku-5-5','Narra el dashboard de inventario (stock/capital muerto); cómputo determinista.'),
  ('despachador','floor','claude-haiku-5-5','Narra rutas/flota de routes_detail; estado operativo determinista.'),
  ('hr_manager','floor','claude-haiku-5-5','Narra nómina/desempeño de snapshots deterministas; recomienda, no decide.'),
  ('credit_intel','floor','claude-haiku-5-5','Score/tier/acción son DETERMINISTAS en SQL; el agente solo narra el porqué.'),
  ('auditor_interno','floor','claude-haiku-5-5','Hallazgos deterministas de get_audit_findings; el agente prioriza y narra.'),
  ('safety','floor','claude-haiku-5-5','Certs/incidentes deterministas de get_safety_snapshot; alerta y prioriza.'),
  ('procurement','floor','claude-haiku-5-5','Reorden y alertas de precio salen del snapshot; el agente narra y prioriza.'),
  -- STANDARD (Sonnet 5.5): razonamiento/estrategia/websearch/redacción/síntesis real
  ('cfo_virtual','standard','claude-sonnet-5-5','Estrategia de capital, forecast y modelado de escenarios: razonamiento financiero real.'),
  ('oficial_rentas','standard','claude-sonnet-5-5','Estrategia fiscal + juicio de fuentes en websearch + incentivos: análisis, no solo narrar.'),
  ('contralor','standard','claude-sonnet-5-5','Explica cuadre y utilidad-vs-caja con criterio contable; razonamiento de cierre.'),
  ('contador','standard','claude-sonnet-5-5','Llena formularios PDF casilla por casilla, proyecciones y amortizaciones: trabajo exacto.'),
  ('vendedor','standard','claude-sonnet-5-5','Diagnóstico de embudo y mensajería de venta: calidad de razonamiento comercial.'),
  ('customer_success','standard','claude-sonnet-5-5','Distingue estacional de fuga y argumenta retención: matiz que pide razonamiento.'),
  ('coo_virtual','standard','claude-sonnet-5-5','ORQUESTADOR: sintetiza varias mesas (A2A) en una lectura integral; síntesis exigente.'),
  ('legal_pr','standard','claude-sonnet-5-5','Razonamiento legal + websearch + redacción de cláusulas con fuente.'),
  ('aduanas_pr','standard','claude-sonnet-5-5','HTS/landed cost + websearch + razonamiento de costo/riesgo.'),
  ('geopolitica','standard','claude-sonnet-5-5','Escenarios de riesgo + websearch + probabilidad cualitativa razonada.'),
  ('benchmark','standard','claude-sonnet-5-5','Comparación vs industria + websearch + brecha accionable razonada.'),
  ('ma_valuation','standard','claude-sonnet-5-5','Valoración por múltiplos + supuestos + rango razonado: análisis financiero.')
on conflict (agent_code) do update set
  tier=excluded.tier, recommended_model=excluded.recommended_model, rationale=excluded.rationale, updated_at=now();

-- ===== 2) Override por-tenant (lo único que lee el Edge). Vacío = usa el modelo del tenant. =====
create table if not exists public.tenant_agent_model (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  agent_code text not null,
  model text not null,
  updated_at timestamptz not null default now(),
  primary key (tenant_id, agent_code)
);
alter table public.tenant_agent_model enable row level security; -- sin policy: solo via RPC SECURITY DEFINER / service_role

-- Helper: ¿el modelo soporta prompt caching? (nunca claude-sonnet-5, que no cachea)
create or replace function public._is_cacheable_model(m text) returns boolean
 language sql immutable set search_path to 'public' as $function$
  select m in ('claude-haiku-5-5','claude-sonnet-5-5','claude-opus-5-5','claude-opus-5','claude-opus-4-8');
$function$;

-- ===== 3) EDGE: mapa agente→modelo override del tenant (jsonb). SOLO service_role. =====
create or replace function public.get_agent_model_map(p_tenant_id uuid)
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select coalesce(jsonb_object_agg(agent_code, model), '{}'::jsonb)
  from public.tenant_agent_model where tenant_id = p_tenant_id;
$function$;
revoke all on function public.get_agent_model_map(uuid) from public, authenticated, anon;
grant execute on function public.get_agent_model_map(uuid) to service_role;

-- ===== 4) UI superadmin: board por agente (tier + recomendado + override + modelo efectivo) =====
create or replace function public.get_agent_model_board(p_tenant_id uuid)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _tmodel text; _res jsonb;
begin
  if not public.is_superadmin() then return '[]'::jsonb; end if;
  select coalesce(nullif(model,''),'claude-sonnet-5-5') into _tmodel from public.tenant_ai_config where tenant_id=p_tenant_id;
  _tmodel := coalesce(_tmodel,'claude-sonnet-5-5');
  select coalesce(jsonb_agg(jsonb_build_object(
    'agent', p.agent_code, 'tier', p.tier, 'recommended', p.recommended_model, 'rationale', p.rationale,
    'override', o.model, 'effective', coalesce(o.model, _tmodel)
  ) order by p.agent_code), '[]'::jsonb) into _res
  from public.agent_model_policy p
  left join public.tenant_agent_model o on o.tenant_id=p_tenant_id and o.agent_code=p.agent_code;
  return jsonb_build_object('tenant_model', _tmodel, 'agents', _res);
end $function$;
revoke all on function public.get_agent_model_board(uuid) from public;
grant execute on function public.get_agent_model_board(uuid) to authenticated;

-- ===== 5) Set/clear UN agente (p_model NULL o '' = volver al modelo del tenant) =====
create or replace function public.set_tenant_agent_model(p_tenant_id uuid, p_agent text, p_model text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  if p_model is null or p_model = '' then
    delete from public.tenant_agent_model where tenant_id=p_tenant_id and agent_code=p_agent;
    return jsonb_build_object('cleared', true);
  end if;
  if not public._is_cacheable_model(p_model) then
    raise exception 'Modelo no permitido (debe soportar caché): %', p_model using errcode='22023';
  end if;
  insert into public.tenant_agent_model(tenant_id, agent_code, model, updated_at)
    values(p_tenant_id, p_agent, p_model, now())
  on conflict (tenant_id, agent_code) do update set model=excluded.model, updated_at=now();
  return jsonb_build_object('saved', true, 'model', p_model);
end $function$;
revoke all on function public.set_tenant_agent_model(uuid, text, text) from public;
grant execute on function public.set_tenant_agent_model(uuid, text, text) to authenticated;

-- ===== 6) Aplicar recomendados (bulk) / volver a modelo único (bulk clear) =====
create or replace function public.apply_agent_model_policy(p_tenant_id uuid)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _n int;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.tenant_agent_model(tenant_id, agent_code, model, updated_at)
    select p_tenant_id, agent_code, recommended_model, now() from public.agent_model_policy
    where public._is_cacheable_model(recommended_model)
  on conflict (tenant_id, agent_code) do update set model=excluded.model, updated_at=now();
  get diagnostics _n = row_count;
  return jsonb_build_object('applied', _n);
end $function$;
revoke all on function public.apply_agent_model_policy(uuid) from public;
grant execute on function public.apply_agent_model_policy(uuid) to authenticated;

create or replace function public.reset_tenant_agent_models(p_tenant_id uuid)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _n int;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  delete from public.tenant_agent_model where tenant_id=p_tenant_id;
  get diagnostics _n = row_count;
  return jsonb_build_object('cleared', _n);
end $function$;
revoke all on function public.reset_tenant_agent_models(uuid) from public;
grant execute on function public.reset_tenant_agent_models(uuid) to authenticated;

commit;
