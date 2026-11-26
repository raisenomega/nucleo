-- DEMO-SEED FIX 3 · Al marcar las facturas 'paid', el trigger trg_invoice_stock descuenta inventario por
-- FIFO y se agota (3 años de ventas > stock sembrado). Para la demo NO queremos agotar el almacén (se ve
-- lleno y sano). Fix: el UPDATE de marcar-pagada corre en session_replication_role='replica' (triggers off)
-- con balance=0 explícito → sin descuento FIFO, sin re-postear GL (el ingreso ya se acumuló en el INSERT).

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

  -- marcar pagadas SIN disparar el descuento FIFO de inventario (replica = triggers off) + balance explícito
  set local session_replication_role = 'replica';
  update public.invoices i set amount_paid = i.total, status = 'paid', balance = 0
  from _spec s where i.id = s.inv_id and s.is_paid;
  set local session_replication_role = 'origin';
end $fn$;
