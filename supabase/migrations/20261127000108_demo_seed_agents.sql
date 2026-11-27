-- DEMO-SEED S8 · Agentes IA: habilita los 22 agentes + chats de muestra on-brand (Wudy materiales) +
-- backlog de auto-mejora + scorecards de calidad. Para que el Centro de Agentes no se vea apagado/vacío.
-- (Los agentes además funcionan EN VIVO vía BYOK; esto es el historial/analítica de muestra.) FASE 2b, replica.
-- Tablas con tenant_id fuera de _keep → se borran/re-crean (idempotente). Códigos de agents_catalog (vivo).

create or replace function public._demo_agents(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  -- 1) habilitar todos los agentes del catálogo para el demo
  insert into public.agent_entitlements (tenant_id, agent_code, active, activated_at)
  select _tenant, code, true, now() - (random()*200||' days')::interval from public.agents_catalog;

  -- 2) chats de muestra (sesión + user + assistant) por agente flagship
  create temp table _chat on commit drop as
  select gen_random_uuid() as sid, w.*, (now() - (random()*120||' days')::interval) as ts
  from (values
    ('cfo_virtual','Pulse financiero','Marisol, dame un pulse de mi negocio','Wudy va sólido: ingreso 2026 ~$2.98M (+65% YoY), margen bruto 38%, neto 4.6% (~$252k). La caja está presionada por CxC alta (~$1.01M, 51 clientes con saldo). Prioridad: cobrar los 2 clientes en hold de crédito y acelerar rotación de inventario.'),
    ('vendedor','Clientes top','¿Quiénes son mis mejores clientes?','Tus ~10 cuentas grandes concentran cerca del 60% del facturado (ferreterías y contratistas lideran). 15 clientes están inactivos (sin compra en 8 meses) — vale una campaña de reactivación.'),
    ('collector','CxC vencida','¿Cuánto me deben y quién?','CxC total ~$1.01M entre 51 clientes con saldo. 2 están sobre su límite de crédito (en hold). Prioriza los 5 mayores saldos vencidos: suman ~40% de la cartera.'),
    ('inventario','Stock bajo','¿Qué materiales tengo bajos?','Varios SKU de cemento y varilla están cerca del punto de reorden; a la rotación actual el cemento a granel se agota en ~2 semanas. Sugiero una orden de compra al proveedor principal.'),
    ('despachador','Rutas de hoy','¿Cómo van las entregas?','Tienes rutas activas con ~7 paradas cada una (ferreterías y obras). Hay cobros pendientes en campo en varias paradas — conviene conciliarlos al cierre de ruta.'),
    ('hr_manager','Mi equipo','¿Cómo está mi plantilla?','Plantilla de 14 (choferes, almacén, ventas, admin y gerencia). Asistencia al día, evaluaciones 2025 completas y capacitaciones en curso (seguridad en almacén, montacargas).'),
    ('contador','Estado contable','¿Están cuadrados mis libros?','Sí: la partida doble cuadra (débitos = créditos). ER 2026: ingreso $2.98M, COGS 62%, neto ~$252k. Las cuentas a vigilar son CxC ($1.01M) y CxP ($729k).'),
    ('coo_virtual','Panorama operativo','Dame el panorama operativo','Ventas crecen (+65% YoY) pero la caja está presionada por CxC e inventario. Cuellos: cobranza y rotación. Acción #1: plan de cobro de los 5 mayores saldos + orden de compra de materiales clave.'),
    ('procurement','Reabastecimiento','¿Debo reabastecer?','Conviene reabastecer cemento, varilla y block este mes. Tu CxP está en $729k — negocia términos net-60 con tus 2 proveedores principales para cuidar la caja.')
  ) as w(code, title, q, a);

  insert into public.agent_sessions (id, tenant_id, user_id, agent_code, title, started_at, last_active_at, message_count, cost_usd_total)
  select sid, _tenant, _actor, code, title, ts, ts + interval '3 min', 2, round((0.01+random()*0.06)::numeric,4) from _chat;

  insert into public.agent_messages (session_id, tenant_id, role, content, model, created_at)
  select sid, _tenant, 'user', q, null, ts from _chat
  union all
  select sid, _tenant, 'assistant', a, 'claude-sonnet-5-5', ts + interval '18 seconds' from _chat;

  -- 3) backlog de auto-mejora (muestra el loop de mejora de los agentes)
  insert into public.agent_backlog (tenant_id, agent_code, title, category, severity, scope, status, source, created_at)
  select _tenant, x.code, x.title, 'other', x.sev, 'tenant', x.st, 'agent', now()-(random()*90||' days')::interval
  from (values
    ('inventario','Falta un tool de rotación por SKU para priorizar el reorden','medium','pendiente'),
    ('collector','Quisiera un aging de CxC por tramos (30/60/90) en un solo tool','medium','pendiente'),
    ('despachador','Algunas paradas no reportan GPS al cerrar la ruta','low','pendiente'),
    ('vendedor','Me gustaría un histórico de compras por cliente para upsell','low','solucionado'),
    ('cfo_virtual','Sería útil un forecast de caja a 90 días','high','pendiente'),
    ('hr_manager','Falta un resumen de licencias pendientes de aprobar','low','solucionado')
  ) x(code, title, sev, st);

  -- 4) scorecards de calidad (página de calidad de agentes)
  insert into public.agent_quality_scores (tenant_id, agent_code, run_at, outcome, mean_len, has_money, has_compare, has_method)
  select _tenant, code, now()-(random()*60||' days')::interval, 'ok',
    (800+floor(random()*1500))::int, true, (random()<0.7), (random()<0.6)
  from public.agents_catalog order by random() limit 14;
end $fn$;
revoke execute on function public._demo_agents(uuid,uuid) from public, anon, authenticated;

-- ── ORQUESTADOR: añade _demo_agents a FASE 2b ───────────────────────────────
create or replace function public._seed_demo_rich(_tenant uuid)
 returns text language plpgsql security definer set search_path to 'public'
as $fn$
declare _is_demo boolean; _actor uuid;
begin
  select is_demo_tenant into _is_demo from public.tenants where id=_tenant;
  if not coalesce(_is_demo,false) then raise exception 'SEGURIDAD: _seed_demo_rich solo opera sobre un tenant demo (is_demo_tenant=true)'; end if;
  set local statement_timeout = 0;
  set local session_replication_role = 'replica';
  perform public._demo_wipe(_tenant);
  perform public._demo_foundation(_tenant);
  perform public._demo_masters(_tenant);
  set local session_replication_role = 'origin';
  select id into _actor from public.profiles
    where tenant_id=_tenant and coalesce(email,'') not like '%@wudy.demo' order by created_at limit 1;
  if _actor is null then select id into _actor from public.profiles where tenant_id=_tenant order by created_at limit 1; end if;
  if _actor is null then raise exception 'El tenant demo no tiene profiles (actor para created_by)'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',_actor::text,'tenant_id',_tenant::text,'role','superadmin','user_role','superadmin')::text, true);
  perform public._demo_sales(_tenant, _actor);
  perform public._demo_cogs(_tenant, _actor);
  perform public._demo_expenses(_tenant, _actor);
  perform public._demo_payroll(_tenant, _actor);
  perform public._demo_leads(_tenant, _actor);
  perform public._demo_marketing(_tenant, _actor);
  perform public._demo_quotes(_tenant, _actor);
  set local session_replication_role = 'replica';
  perform public._demo_hr_roster(_tenant, _actor);
  perform public._demo_hr_attendance(_tenant, _actor);
  perform public._demo_hr_leaves(_tenant, _actor);
  perform public._demo_hr_evals(_tenant, _actor);
  perform public._demo_hr_training(_tenant, _actor);
  perform public._demo_hr_onboarding(_tenant, _actor);
  perform public._demo_hr_certs(_tenant, _actor);
  perform public._demo_routes(_tenant, _actor);
  perform public._demo_sales_orders(_tenant, _actor);
  perform public._demo_delivery_notes(_tenant, _actor);
  perform public._demo_inventory_movements(_tenant, _actor);
  perform public._demo_appointments(_tenant, _actor);
  perform public._demo_income(_tenant, _actor);
  perform public._demo_web_orders(_tenant, _actor);
  perform public._demo_agents(_tenant, _actor);
  perform public._demo_customers_link(_tenant, _actor);
  set local session_replication_role = 'origin';
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0-S9 · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
