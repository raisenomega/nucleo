-- DEMO-SEED FIX 2 · La demo estaba en accounting_basis='cash' → _gl_post_invoice NO acumula ingreso en caja
-- (el ingreso se reconoce al cobrar). Fix: poner la demo en 'accrual' (devengado) → la factura postea
-- Dr 1120/Cr 4100/Cr 2120 y la curva aparece en el Estado de Resultados.
-- + user_role en los claims (is_superadmin para eximir el guard demo) + marcar facturas pagadas (amount_paid
--   vive en el RPC record_invoice_payment, no en un trigger → se setea explícito acá).

create or replace function public._demo_foundation(_tenant uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  update public.tenants set display_name='Wudy Solutions LLC', legal_name='Wudy Solutions LLC',
    gl_enabled=true, accounting_basis='accrual' where id=_tenant;
  if not exists (select 1 from public.chart_of_accounts where tenant_id=_tenant) then perform public._seed_chart_of_accounts(_tenant); end if;
  if not exists (select 1 from public.settings where tenant_id=_tenant and key='fiscal_preset') then perform public.seed_pr_fiscal_preset(_tenant); end if;
  update public.tenant_themes set primary_color='#E8590C', accent_color='#1E293B' where tenant_id=_tenant;
  update public.tenant_landing_config set
    hero_title='Wudy Solutions LLC',
    hero_subtitle='Materiales de construcción al por mayor y detal — cemento, losas, sanitarios, pega, blocks y más. Entrega con ruta propia en todo Puerto Rico.',
    hero_cta_label='Cotizar materiales', hero_cta_type='quote',
    meta_title='Wudy Solutions — Materiales de Construcción PR',
    meta_description='Distribuidor y fabricante de materiales de construcción en Puerto Rico: cemento, losas, lavamanos, inodoros, pega, blocks. Entrega a tu obra.',
    public_phone='787-555-0142', public_email='ventas@wudysolutions.com',
    public_address='Carr. 2 Km 15.4, Bayamón, PR 00959',
    section_services_title='Servicios', section_products_title='Materiales', section_packages_title='Paquetes de obra'
  where tenant_id=_tenant;
end $fn$;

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

  insert into public.invoices (id, tenant_id, invoice_number, client_name, customer_id, items, subtotal, tax, total, status, due_date, created_by, created_at, updated_at)
  select s.inv_id, _tenant, 'INV-'||s.yr||'-'||lpad(s.rn::text,5,'0'),
    c.display_name, c.id, '[]'::jsonb, s.subtotal, 0, s.subtotal,
    'sent', (s.idate + 30), _actor, s.idate::timestamptz, s.idate::timestamptz
  from _spec s
  cross join lateral (select id, display_name from public.customer_profiles where tenant_id=_tenant order by random() limit 1) c;

  insert into public.invoice_line_items (tenant_id, invoice_id, product_id, description, quantity, unit_price, tax_pct, line_total, sort, created_at)
  select _tenant, s.inv_id, s.product_id, s.pname, s.qty, s.price, 0, s.subtotal, 0, s.idate::timestamptz
  from _spec s;

  insert into public.invoice_payments (tenant_id, invoice_id, amount, payment_date, reference, created_by, created_at)
  select _tenant, s.inv_id, s.subtotal, (s.idate + (5 + floor(random()*35))::int),
    'Pago factura '||s.yr, _actor, (s.idate + (5 + floor(random()*35))::int)::timestamptz
  from _spec s where s.is_paid;

  -- marcar las pagadas (el amount_paid/status vive en el RPC, no en trigger)
  update public.invoices i set amount_paid = i.total, status = 'paid'
  from _spec s where i.id = s.inv_id and s.is_paid;
end $fn$;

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
  perform public._demo_sales(_tenant, _actor);
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0 + S1 + S3 accrual · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
