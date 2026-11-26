-- DEMO-SEED S5a+S5c · Gastos operativos (tabla expenses → auto-GL por categoría) + Nómina (payroll_workers
-- SIN auth + payroll → auto-GL 6100/6110/1119/2140). Headcount crece con el negocio (hire dates).
-- Categorías de gasto con account_id explícito → mapeo garantizado a 6200/6300/6400/6500/6600/6800/6900.

create or replace function public._demo_expenses(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _pm uuid;
begin
  -- categorías de gasto mapeadas a su cuenta
  insert into public.categories (tenant_id, kind, label, account_id, sort)
  select _tenant, 'expense', x.label, (select id from public.chart_of_accounts where tenant_id=_tenant and account_code=x.code), x.srt
  from (values ('Alquiler','6200',1),('Servicios Públicos','6300',2),('Marketing','6400',3),
    ('Seguros','6500',4),('Mantenimiento de Flota','6600',5),('Combustible','6800',6),('Gastos Varios','6900',7)
  ) x(label,code,srt)
  on conflict (tenant_id, kind, label) do update set account_id=excluded.account_id;
  insert into public.categories (tenant_id, kind, label, sort) values (_tenant,'payment_method','Efectivo',1)
  on conflict (tenant_id, kind, label) do nothing;
  select id into _pm from public.categories where tenant_id=_tenant and kind='payment_method' order by sort limit 1;

  -- 7 gastos/mes como % del ingreso del mes (~16% opex)
  insert into public.expenses (tenant_id, category_id, payment_method_id, amount, expense_date, created_by, created_at)
  select _tenant, cat.id, _pm, round(r.rev * e.pct, 2), (r.m + e.day), _actor, (r.m + e.day)::timestamptz
  from (select date_trunc('month',created_at)::date as m, sum(subtotal) as rev from public.invoices where tenant_id=_tenant group by 1) r
  cross join (values ('Alquiler',0.025,3),('Servicios Públicos',0.015,8),('Marketing',0.02,12),
    ('Seguros',0.015,5),('Mantenimiento de Flota',0.025,18),('Combustible',0.04,22),('Gastos Varios',0.02,25)
  ) e(label,pct,day)
  join public.categories cat on cat.tenant_id=_tenant and cat.kind='expense' and cat.label=e.label;
end $fn$;
revoke execute on function public._demo_expenses(uuid,uuid) from public, anon, authenticated;

create or replace function public._demo_payroll(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _pm uuid;
begin
  select id into _pm from public.categories where tenant_id=_tenant and kind='payment_method' order by sort limit 1;

  create temp table _wrk on commit drop as
  select gen_random_uuid() as wid, w.* from (values
    ('Luis Ramos Díaz','Chofer','Distribución',2100,0),('Carlos Vega Torres','Chofer','Distribución',2100,0),
    ('José Rivera Colón','Chofer','Distribución',2000,6),('Pedro Santiago Ortiz','Chofer','Distribución',2000,18),
    ('Miguel Figueroa','Almacenista','Almacén',1900,0),('Ana Morales','Almacenista','Almacén',1850,3),
    ('Héctor Cruz','Almacenista','Almacén',1900,20),('María Torres','Vendedora','Ventas',2600,0),
    ('Roberto Díaz','Vendedor','Ventas',2500,10),('Luz Pérez','Vendedora','Ventas',2400,24),
    ('Carmen Ortiz','Administración','Administración',2300,0),('Rosa Vega','Contabilidad','Administración',2200,14),
    ('Juan Colón','Gerente de Operaciones','Gerencia',3500,0),('Ángel Ramos','Mecánico','Mantenimiento',1950,8)
  ) as w(full_name, role, dept, gross, hire);

  insert into public.payroll_workers (tenant_id, id, full_name, department, specialty, daily_rate, active, created_by)
  select _tenant, wid, full_name, dept, role, round(gross/22.0,2), true, _actor from _wrk;

  -- una corrida de nómina por trabajador por mes activo (desde su hire hasta nov 2026)
  insert into public.payroll (tenant_id, external_worker_id, amount, gross_salary, net_salary, total_employer_cost,
    period, payment_method_id, pay_date, created_by, created_at)
  select _tenant, w.wid, w.gross, w.gross, round(w.gross*0.88,2), round(w.gross*1.105,2),
    'Mensual'::public.payroll_period, _pm,
    make_date(2024+(ms/12), (ms%12)+1, 24), _actor, make_date(2024+(ms/12), (ms%12)+1, 24)::timestamptz
  from _wrk w cross join generate_series(0,34) ms where ms >= w.hire;
end $fn$;
revoke execute on function public._demo_payroll(uuid,uuid) from public, anon, authenticated;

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
  perform public._demo_cogs(_tenant, _actor);
  perform public._demo_expenses(_tenant, _actor);
  perform public._demo_payroll(_tenant, _actor);
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0+S1+S3+S5 · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
