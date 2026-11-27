-- DEMO-SEED S3b · Ingresos de contado (tabla income → página Finanzas→Ingresos, cierra D4).
-- Ventas de mostrador / cobro en ruta, SEPARADAS de las facturas. Corre en FASE 2b (replica) → el
-- trigger trg_gl_post_income NO dispara → NO suma al GL (decisión del dueño): el P&L/curva validado
-- ($5.5M ingreso, neto $253k) queda EXACTO. Categorías de ingreso propias y limpias (idempotentes).
-- Idempotente: income NO está en _keep de _demo_wipe → se borra y re-siembra solo.

create or replace function public._demo_income(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _pm uuid;
begin
  -- categorías de ingreso limpias (no toca las viejas; idempotente)
  insert into public.categories (tenant_id, kind, label, sort) values
    (_tenant,'income','Ventas de contado (mostrador)',1),
    (_tenant,'income','Servicio de ruta (cobro en entrega)',2),
    (_tenant,'income','Otros ingresos',3)
  on conflict (tenant_id, kind, label) do nothing;
  insert into public.categories (tenant_id, kind, label, sort) values (_tenant,'payment_method','Efectivo',1)
    on conflict (tenant_id, kind, label) do nothing;
  select id into _pm from public.categories where tenant_id=_tenant and kind='payment_method' and label='Efectivo' limit 1;

  -- ~8 ventas de contado por mes de negocio (montos modestos) sobre 3 años
  insert into public.income (tenant_id, category_id, payment_method_id, amount, income_date,
    client_reference, notes, created_by, created_at, updated_at)
  select _tenant, cat.id, _pm, round((80 + random()*1200)::numeric,2), dd.d,
    (array['Cliente de mostrador','Contratista','Ferretería local','Particular','Constructora'])[(1+floor(random()*5))::int],
    'Venta de contado en mostrador', _actor, dd.d::timestamptz, dd.d::timestamptz
  from (select date_trunc('month',created_at)::date as m from public.invoices where tenant_id=_tenant group by 1) r
  cross join generate_series(1,8) n
  cross join lateral (select (r.m + (floor(random()*26))::int)::date as d) dd
  cross join lateral (select id from public.categories where tenant_id=_tenant and kind='income'
    and label in ('Ventas de contado (mostrador)','Servicio de ruta (cobro en entrega)','Otros ingresos')
    order by random() limit 1) cat;
end $fn$;
revoke execute on function public._demo_income(uuid,uuid) from public, anon, authenticated;

-- ── ORQUESTADOR: añade _demo_income a FASE 2b (replica, sin GL) ──────────────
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
  -- FASE 2b: operaciones + ingresos de contado (log/display) en replica → sin side-effects sobre stock/GL
  set local session_replication_role = 'replica';
  perform public._demo_routes(_tenant, _actor);
  perform public._demo_sales_orders(_tenant, _actor);
  perform public._demo_delivery_notes(_tenant, _actor);
  perform public._demo_inventory_movements(_tenant, _actor);
  perform public._demo_appointments(_tenant, _actor);
  perform public._demo_income(_tenant, _actor);
  set local session_replication_role = 'origin';
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0+S1+S2+S3+S3b+S4+S5 · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
