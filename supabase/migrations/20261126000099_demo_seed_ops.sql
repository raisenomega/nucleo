-- DEMO-SEED S4 · Operaciones: rutas+paradas, órdenes de venta+líneas, notas de entrega,
-- movimientos de inventario (entradas) y citas/agenda. TODO en replica (triggers off): es data de
-- OPERACIÓN/log/display, NO toca stock ni GL (la verdad financiera ya vive en el Libro Mayor por S3/S5).
-- Respeta D2 (doble fuente de stock) y evita drift. Fechas históricas; algunas citas futuras (agenda viva).
-- Idempotente: _demo_wipe borra estas tablas (tienen tenant_id, no están en _keep) al re-correr.

-- ── RUTAS DE ENTREGA + PARADAS ───────────────────────────────────────────────
create or replace function public._demo_routes(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _truck uuid;
begin
  select id into _truck from public.tenant_assets
    where tenant_id=_tenant and asset_type='vehicle' order by random() limit 1;

  -- índice único service_routes_one_per_day (tenant,route_date,assigned_to): 1 ruta/día/chofer.
  -- 3 días FIJOS distintos por mes (3,12,21) → sin colisión (todas van al mismo _actor).
  create temp table _rt on commit drop as
  select gen_random_uuid() as rid,
    make_date(2024+(ms/12),(ms%12)+1, (k*9+3))::date as rdate
  from generate_series(0,34) ms cross join generate_series(0,2) k;

  insert into public.service_routes (id, tenant_id, route_date, assigned_to, status, asset_id, notes, created_by, created_at, updated_at)
  select rid, _tenant, rdate, _actor,
    case when rdate < current_date then 'Completada' else 'Planificada' end,
    _truck, 'Ruta de distribución de materiales de construcción', _actor, rdate::timestamptz, rdate::timestamptz
  from _rt;

  insert into public.route_stops (tenant_id, route_id, stop_order, client_name, address, city, service_type,
    scheduled_time, estimated_amount, actual_amount, status, customer_id, completed_at, created_at, updated_at)
  select _tenant, r.rid, s.ord, c.display_name,
    'Carr. '||(2+floor(random()*150))::int||' Km '||(1+floor(random()*40))::int,
    (array['Bayamón','Caguas','Carolina','Ponce','Arecibo','Guaynabo','Toa Baja','San Juan'])[(1+floor(random()*8))::int],
    'Entrega de materiales',
    (time '07:00' + (s.ord * interval '40 min')),
    round((300+random()*2500)::numeric,2), round((300+random()*2500)::numeric,2),
    case when r.rdate < current_date then 'Completada' else 'Pendiente' end,
    c.id, case when r.rdate < current_date then r.rdate::timestamptz end, r.rdate::timestamptz, r.rdate::timestamptz
  from _rt r
  cross join lateral generate_series(1, (4+floor(random()*4))::int) s(ord)
  cross join lateral (select id, display_name from public.customer_profiles where tenant_id=_tenant order by random() limit 1) c;
end $fn$;
revoke execute on function public._demo_routes(uuid,uuid) from public, anon, authenticated;

-- ── ÓRDENES DE VENTA + LÍNEAS ────────────────────────────────────────────────
create or replace function public._demo_sales_orders(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  create temp table _so on commit drop as
  select gen_random_uuid() as oid, row_number() over () as rn,
    (now() - (random()*900||' days')::interval)::date as odate
  from generate_series(1,130) g;

  insert into public.sales_orders (id, tenant_id, order_number, customer_id, quote_id, order_date, delivery_date,
    status, subtotal, tax_amount, discount_amount, total, payment_terms, created_by, created_at, updated_at)
  select o.oid, _tenant, 'SO-'||to_char(o.odate,'YYYY')||'-'||lpad(o.rn::text,4,'0'),
    c.id, q.id, o.odate, (o.odate + (2+floor(random()*6))::int),
    (array['invoiced','closed','invoiced','shipped','confirmed','invoiced'])[(1+floor(random()*6))::int],
    0,0,0,0, 'net_30', _actor, o.odate::timestamptz, o.odate::timestamptz
  from _so o
  cross join lateral (select id from public.customer_profiles where tenant_id=_tenant order by random() limit 1) c
  left join lateral (select id from public.quotes where tenant_id=_tenant and status in ('accepted','converted') order by random() limit 1) q on true;

  -- subtotal/tax/total son GENERATED ALWAYS → NO insertar (se calculan solas)
  insert into public.sales_order_items (sales_order_id, tenant_id, item_id, description, qty_ordered, qty_shipped,
    qty_invoiced, unit_price, tax_pct, line_order, created_at)
  select o.oid, _tenant, it.id, it.name, it.q, it.q, it.q, it.pr, 11.5, ln.ord, o.odate::timestamptz
  from _so o
  cross join lateral generate_series(1,(1+floor(random()*3))::int) ln(ord)
  cross join lateral (select id, name, round(coalesce(avg_cost,50)*1.4,2) as pr, (1+floor(random()*20))::int as q
    from public.inventory_items where tenant_id=_tenant order by random() limit 1) it;

  update public.sales_orders so
    set subtotal=s.sub, tax_amount=s.tx, total=s.tot
  from (select sales_order_id, sum(subtotal) sub, sum(tax) tx, sum(total) tot
        from public.sales_order_items where tenant_id=_tenant group by sales_order_id) s
  where so.id=s.sales_order_id and so.tenant_id=_tenant;
end $fn$;
revoke execute on function public._demo_sales_orders(uuid,uuid) from public, anon, authenticated;

-- ── NOTAS DE ENTREGA (de las órdenes despachadas/facturadas) ─────────────────
create or replace function public._demo_delivery_notes(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.delivery_notes (tenant_id, note_number, sales_order_id, customer_id, status,
    dispatch_date, delivery_date, shipping_notes, received_by, dispatched_by, delivered_by,
    dispatched_at, delivered_at, created_by, created_at, updated_at)
  select _tenant,
    'ENT-'||to_char(so.order_date,'YYYY')||'-'||lpad(row_number() over (order by so.order_date, so.id)::text,4,'0'),
    so.id, so.customer_id, 'delivered',
    so.order_date+1, so.order_date+2, 'Entrega en obra', 'Recibido en destino', _actor, _actor,
    (so.order_date+1)::timestamptz, (so.order_date+2)::timestamptz, _actor, so.created_at, so.created_at
  from public.sales_orders so
  where so.tenant_id=_tenant and so.status in ('invoiced','closed','shipped');
end $fn$;
revoke execute on function public._demo_delivery_notes(uuid,uuid) from public, anon, authenticated;

-- ── MOVIMIENTOS DE INVENTARIO (entradas / recepciones) ──────────────────────
create or replace function public._demo_inventory_movements(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _wh uuid;
begin
  select id into _wh from public.warehouses where tenant_id=_tenant order by created_at limit 1;

  insert into public.inventory_movements (tenant_id, item_id, movement_type, quantity, delta, unit_cost,
    movement_date, warehouse_id, notes, created_by, created_at)
  select _tenant, it.id, 'entrada', mv.qty, mv.qty, round(coalesce(it.avg_cost,50),2),
    mv.mdate, _wh, 'Recepción de mercancía de proveedor', _actor, mv.mdate::timestamptz
  from public.inventory_items it
  cross join lateral (
    select (50+floor(random()*400))::numeric as qty,
      (now() - (random()*900||' days')::interval)::date as mdate
    from generate_series(1,(3+floor(random()*5))::int)
  ) mv
  where it.tenant_id=_tenant;
end $fn$;
revoke execute on function public._demo_inventory_movements(uuid,uuid) from public, anon, authenticated;

-- ── CITAS / AGENDA (pasadas completadas + futuras agendadas → agenda viva) ───
create or replace function public._demo_appointments(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.appointments (tenant_id, title, starts_at, ends_at, status, notes, created_by, created_at, updated_at)
  select _tenant,
    (array['Visita técnica a obra','Reunión con contratista','Cotización en sitio','Entrega programada','Levantamiento de materiales','Seguimiento de cuenta'])[(1+floor(random()*6))::int]||' — '||c.display_name,
    q.st, q.st + interval '1 hour',
    case when q.st < now() then (array['completada','completada','completada','cancelada','no-show'])[(1+floor(random()*5))::int]
         else (array['agendada','confirmada'])[(1+floor(random()*2))::int] end,
    'Agenda de operaciones', _actor,
    least(q.st, now()) - interval '2 days', least(q.st, now()) - interval '2 days'
  from (
    select (now() - (random()*700||' days')::interval) as st from generate_series(1,70)
    union all
    select (now() + (random()*30||' days')::interval) from generate_series(1,12)
  ) q
  cross join lateral (select display_name from public.customer_profiles where tenant_id=_tenant order by random() limit 1) c;
end $fn$;
revoke execute on function public._demo_appointments(uuid,uuid) from public, anon, authenticated;

-- ── ORQUESTADOR: añade FASE 2b (operaciones en replica) ─────────────────────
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
  select id into _actor from public.profiles where tenant_id=_tenant order by created_at limit 1;
  if _actor is null then raise exception 'El tenant demo no tiene profiles (actor para created_by)'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',_actor::text,'tenant_id',_tenant::text,'role','superadmin','user_role','superadmin')::text, true);
  -- FASE 2: transacciones con triggers ON (GL auto-postea)
  perform public._demo_sales(_tenant, _actor);
  perform public._demo_cogs(_tenant, _actor);
  perform public._demo_expenses(_tenant, _actor);
  perform public._demo_payroll(_tenant, _actor);
  perform public._demo_leads(_tenant, _actor);
  perform public._demo_marketing(_tenant, _actor);
  perform public._demo_quotes(_tenant, _actor);
  -- FASE 2b: operaciones (log/display) en replica → sin side-effects sobre stock/GL
  set local session_replication_role = 'replica';
  perform public._demo_routes(_tenant, _actor);
  perform public._demo_sales_orders(_tenant, _actor);
  perform public._demo_delivery_notes(_tenant, _actor);
  perform public._demo_inventory_movements(_tenant, _actor);
  perform public._demo_appointments(_tenant, _actor);
  set local session_replication_role = 'origin';
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0+S1+S2+S3+S4+S5 · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
