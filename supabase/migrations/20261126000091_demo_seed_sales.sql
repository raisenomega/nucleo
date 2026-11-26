-- DEMO-SEED S3 · Venta→dinero de Wudy Solutions. Facturas + líneas + pagos distribuidos 2024→2026 para
-- pegar la curva 2024 $780k · 2025 $1.8M · 2026 $3M (ene-nov, sin fechas futuras por el reset diario).
-- El GL se auto-postea (triggers ON en FASE 2): factura → Dr 1120/Cr 4100/Cr 2120; pago → Dr 1119/Cr 1120.
-- Fechas de negocio = invoices.created_at (así el _gl_post fecha el asiento histórico). IVU=0 (reventa B2B).
-- El orquestador impersona al dueño (jwt claims sub/tenant_id/role=superadmin) para created_by + exención del guard.

create or replace function public._demo_sales(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  create temp table _spec on commit drop as
  with base as (
    select
      (2024 + (mseq/12))::int as yr, ((mseq % 12) + 1)::int as mo,
      make_date((2024 + (mseq/12))::int, ((mseq % 12) + 1)::int, (1 + floor(random()*25))::int) as idate,
      (case (2024 + (mseq/12))::int when 2024 then 3250 when 2025 then 7500 else 13636 end)
        * (array[0.8,0.85,1.0,1.1,1.15,1.1,1.05,1.0,0.85,0.9,1.0,1.2])[((mseq % 12) + 1)]
        * (0.45 + random()*1.1) as ticket
    from generate_series(0,34) mseq cross join generate_series(1,20) s
  ),
  withprod as (
    select b.*, p.id as product_id, p.price, p.name as pname
    from base b
    cross join lateral (select id, price, name from public.tenant_landing_products
       where tenant_id=_tenant and price > 0 order by random() limit 1) p
  )
  select gen_random_uuid() as inv_id, yr, idate, product_id, price, pname,
    greatest(round(ticket/price)::int,1) as qty,
    (greatest(round(ticket/price)::int,1) * price) as subtotal,
    row_number() over (order by idate) as rn,
    (random() < 0.82) as is_paid
  from withprod;

  -- Facturas (status 'sent' → el GL acumula el ingreso; created_at histórico → asiento con fecha correcta)
  insert into public.invoices (id, tenant_id, invoice_number, client_name, customer_id, items, subtotal, tax, total, status, due_date, created_by, created_at, updated_at)
  select s.inv_id, _tenant, 'INV-'||s.yr||'-'||lpad(s.rn::text,5,'0'),
    c.display_name, c.id, '[]'::jsonb, s.subtotal, 0, s.subtotal,
    'sent', (s.idate + 30), _actor, s.idate::timestamptz, s.idate::timestamptz
  from _spec s
  cross join lateral (select id, display_name from public.customer_profiles where tenant_id=_tenant order by random() limit 1) c;

  -- Líneas (1 por factura: producto real × cantidad; line_total = subtotal)
  insert into public.invoice_line_items (tenant_id, invoice_id, product_id, description, quantity, unit_price, tax_pct, line_total, sort, created_at)
  select _tenant, s.inv_id, s.product_id, s.pname, s.qty, s.price, 0, s.subtotal, 0, s.idate::timestamptz
  from _spec s;

  -- Pagos (82% pagadas; el trigger marca la factura 'paid' + el GL postea el efectivo). El resto queda en CxC.
  insert into public.invoice_payments (tenant_id, invoice_id, amount, payment_date, reference, created_by, created_at)
  select _tenant, s.inv_id, s.subtotal, (s.idate + (5 + floor(random()*35))::int),
    'Pago factura '||s.yr, _actor, (s.idate + (5 + floor(random()*35))::int)::timestamptz
  from _spec s where s.is_paid;
end $fn$;
revoke execute on function public._demo_sales(uuid,uuid) from public, anon, authenticated;

-- Orquestador: FASE 2 impersona al dueño (created_by + GL + guard) y siembra ventas.
create or replace function public._seed_demo_rich(_tenant uuid)
 returns text language plpgsql security definer set search_path to 'public'
as $fn$
declare _is_demo boolean; _actor uuid;
begin
  select is_demo_tenant into _is_demo from public.tenants where id=_tenant;
  if not coalesce(_is_demo,false) then raise exception 'SEGURIDAD: _seed_demo_rich solo opera sobre un tenant demo (is_demo_tenant=true)'; end if;
  set local statement_timeout = 0;
  -- FASE 1 — wipe + fundación + maestros (triggers+FK OFF)
  set local session_replication_role = 'replica';
  perform public._demo_wipe(_tenant);
  perform public._demo_foundation(_tenant);
  perform public._demo_masters(_tenant);
  set local session_replication_role = 'origin';
  -- actor + impersonación (auth.uid()=actor, current_tenant()=tenant, is_superadmin()=true)
  select id into _actor from public.profiles where tenant_id=_tenant order by created_at limit 1;
  if _actor is null then raise exception 'El tenant demo no tiene profiles (actor para created_by)'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',_actor::text,'tenant_id',_tenant::text,'role','superadmin')::text, true);
  -- FASE 2 — transacciones con GL auto-posteado
  perform public._demo_sales(_tenant, _actor);   -- S3
  -- (los jwt claims son set_config local → se resetean solos al commit de la transacción)
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0 fundación + S1 maestros + S3 ventas · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
