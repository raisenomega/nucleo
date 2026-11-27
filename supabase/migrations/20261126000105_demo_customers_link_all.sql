-- DEMO-SEED FIX INTEGRAL (D9) · Portal cliente /customers todo en $0.
-- Hallazgos (modo caza): (1) get_customer_billing suma INCOME por customer_id, y mi income tenía
-- customer_id NULL → FACTURADO $0. (2) sales_orders/quotes/route_stops/delivery_notes todas a 1 cliente
-- (lateral random no-correlacionado). (3) columna ÓRDENES lee tenant_landing_orders (nunca sembradas).
-- FIX: _demo_web_orders (órdenes web por cliente) + _demo_customers_link reparte TODO por-fila
-- (subquery correlacionado en el SET, md5 por fila) + reconstruye income como reflejo de las facturas
-- (facturado por cliente = sus facturas) + enriquece + activo/inactivo + hold + deuda de campo.
-- Sin GL (replica). Corre al final de FASE 2b.

-- ── ÓRDENES WEB (storefront) por cliente ────────────────────────────────────
create or replace function public._demo_web_orders(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.tenant_landing_orders (tenant_id, order_number, customer_id, customer_name, customer_email,
    items, subtotal, tax, total, currency, status, payment_status, order_type, paid_at, created_at, updated_at)
  select _tenant, 'WEB-'||to_char(dd.d,'YYYY')||'-'||lpad((row_number() over())::text,5,'0'),
    c.id, c.display_name, coalesce(c.email,'cliente@wudy.demo'),
    jsonb_build_array(jsonb_build_object('name','Pedido de materiales','qty',(1+floor(random()*8))::int,'price',round((40+random()*400)::numeric,2))),
    a.amt, round(a.amt*0.115,2), round(a.amt*1.115,2), 'USD', 'delivered','paid','one_time', dd.d, dd.d, now()
  from (select id, display_name, email from public.customer_profiles where tenant_id=_tenant) c
  cross join generate_series(1,5) n
  cross join lateral (select (now() - (random()*700||' days')::interval) as d) dd
  cross join lateral (select round((100+random()*3000)::numeric,2) as amt) a
  where random() < 0.55;
end $fn$;
revoke execute on function public._demo_web_orders(uuid,uuid) from public, anon, authenticated;

-- ── ENLAZAR TODO AL CLIENTE (facturas, income, órdenes, cotizaciones, paradas, entregas) ──
create or replace function public._demo_customers_link(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _cat uuid; _pm uuid;
begin
  -- A) FACTURAS: pool Pareto (pocas cuentas grandes, muchas chicas; ninguno en $0)
  create temp table _pool on commit drop as
  with ranked as (
    select id, display_name, row_number() over (order by random()) as rk
    from public.customer_profiles where tenant_id=_tenant
  )
  select r.id, r.display_name, row_number() over (order by random()) as slot
  from ranked r
  cross join lateral generate_series(1, case when r.rk <= 10 then 10 when r.rk <= 40 then 3 else 1 end) g;

  with inv as (
    select id, row_number() over (order by random()) as irn from public.invoices where tenant_id=_tenant
  ), np as (select count(*) as n from _pool)
  update public.invoices i set customer_id = p.id, client_name = p.display_name
  from inv, _pool p, np
  where i.id = inv.id and p.slot = 1 + (inv.irn % np.n);

  -- B) COTIZACIONES / ÓRDENES / PARADAS: por-fila correlacionado (subquery en el SET, md5 por fila)
  update public.quotes q set (customer_id, client_name) = (
    select c.id, c.display_name from public.customer_profiles c
    where c.tenant_id=_tenant order by md5(c.id::text||q.id::text) limit 1)
  where q.tenant_id=_tenant;

  update public.sales_orders so set customer_id = (
    select c.id from public.customer_profiles c
    where c.tenant_id=_tenant order by md5(c.id::text||so.id::text) limit 1)
  where so.tenant_id=_tenant;

  update public.route_stops rs set (customer_id, client_name) = (
    select c.id, c.display_name from public.customer_profiles c
    where c.tenant_id=_tenant order by md5(c.id::text||rs.id::text) limit 1)
  where rs.tenant_id=_tenant;

  update public.delivery_notes dn set customer_id = so.customer_id
  from public.sales_orders so where dn.sales_order_id=so.id and dn.tenant_id=_tenant;

  -- C) INCOME = reflejo por cliente de las facturas → FACTURADO cuadra (get_customer_billing suma income)
  select id into _cat from public.categories where tenant_id=_tenant and kind='income' order by sort limit 1;
  select id into _pm from public.categories where tenant_id=_tenant and kind='payment_method' and label='Efectivo' limit 1;
  delete from public.income where tenant_id=_tenant;
  insert into public.income (tenant_id, category_id, payment_method_id, amount, income_date, customer_id,
    client_reference, notes, created_by, created_at, updated_at)
  select _tenant, _cat, _pm, i.total, i.created_at::date, i.customer_id, i.client_name,
    'Ingreso por factura '||i.invoice_number, _actor, i.created_at, now()
  from public.invoices i where i.tenant_id=_tenant and i.status <> 'draft';

  -- D) enriquecer perfil
  update public.customer_profiles c set
    customer_type = (array['business','business','business','business','individual'])[(1+floor(random()*5))::int],
    credit_limit  = (array[5000,10000,15000,25000,50000])[(1+floor(random()*5))::int],
    payment_terms = (array['net_30','net_30','net_30','net_60','immediate'])[(1+floor(random()*5))::int]
  where c.tenant_id=_tenant;

  -- E) activo/inactivo DERIVADO del flujo real (factura en últimos 8 meses = activo)
  update public.customer_profiles c
    set is_active = exists (select 1 from public.invoices i
      where i.customer_id=c.id and i.created_at >= now() - interval '8 months')
  where c.tenant_id=_tenant;

  -- F) algunas paradas con cobro pendiente (deuda de campo en el 360)
  update public.route_stops set pending_collection = true
  where tenant_id=_tenant and status='Completada' and random() < 0.12;

  -- G) hold de crédito a los 2 mayores deudores
  update public.customer_profiles c set on_hold=true, hold_reason='Límite de crédito excedido — CxC vencida'
  where c.tenant_id=_tenant and c.id in (
    select i.customer_id from public.invoices i
    where i.tenant_id=_tenant and coalesce(i.balance,0) > 0
    group by i.customer_id order by sum(i.balance) desc limit 2);
end $fn$;
revoke execute on function public._demo_customers_link(uuid,uuid) from public, anon, authenticated;

-- ── ORQUESTADOR: web orders + link al final de FASE 2b ───────────────────────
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
  perform public._demo_customers_link(_tenant, _actor);
  set local session_replication_role = 'origin';
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0-S7b + clientes360-full · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
