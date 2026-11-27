-- DEMO-SEED FIX (D9) · Clientes 360 desconectado del flujo de ingresos.
-- BUG: _demo_sales asignó TODAS las 700 facturas al MISMO customer_id (subquery no-correlacionado
-- evaluado una sola vez) → 63 de 64 clientes en $0 facturado. El 360 (get_customer_billing/ar/timeline)
-- agrega por invoices.customer_id, así que todo salía vacío.
-- FIX: _demo_customers_link reparte las facturas entre los 64 (Pareto, ninguno en $0), deriva is_active
-- del flujo real (compra en últimos 8 meses), enriquece el perfil, y pone en hold a los top deudores.
-- NO toca GL ni la curva (customer_id no afecta montos/fechas). Corre en FASE 2b (replica), tras _demo_sales.

create or replace function public._demo_customers_link(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  -- 1) pool ponderado de clientes (Pareto: 10 grandes, 30 medianos, resto chicos)
  create temp table _pool on commit drop as
  with ranked as (
    select id, display_name, row_number() over (order by random()) as rk
    from public.customer_profiles where tenant_id=_tenant
  )
  select r.id, r.display_name, row_number() over (order by random()) as slot
  from ranked r
  cross join lateral generate_series(1, case when r.rk <= 10 then 10 when r.rk <= 40 then 3 else 1 end) g;

  -- 2) repartir facturas en los slots (cíclico) → distribución ponderada; todos con facturas
  with inv as (
    select id, row_number() over (order by random()) as irn from public.invoices where tenant_id=_tenant
  ), np as (select count(*) as n from _pool)
  update public.invoices i
    set customer_id = p.id, client_name = p.display_name
  from inv, _pool p, np
  where i.id = inv.id and p.slot = 1 + (inv.irn % np.n);

  -- 3) enriquecer perfil para el 360
  update public.customer_profiles c set
    customer_type = (array['business','business','business','business','individual'])[(1+floor(random()*5))::int],
    credit_limit  = (array[5000,10000,15000,25000,50000])[(1+floor(random()*5))::int],
    payment_terms = (array['net_30','net_30','net_30','net_60','immediate'])[(1+floor(random()*5))::int]
  where c.tenant_id=_tenant;

  -- 4) activo/inactivo DERIVADO del flujo real (compra en últimos 8 meses = activo)
  update public.customer_profiles c
    set is_active = exists (select 1 from public.invoices i
      where i.customer_id=c.id and i.created_at >= now() - interval '8 months')
  where c.tenant_id=_tenant;

  -- 5) hold de crédito a los 2 mayores deudores (escenario CxC vencida)
  update public.customer_profiles c set on_hold=true, hold_reason='Límite de crédito excedido — CxC vencida'
  where c.tenant_id=_tenant and c.id in (
    select i.customer_id from public.invoices i
    where i.tenant_id=_tenant and coalesce(i.balance,0) > 0
    group by i.customer_id order by sum(i.balance) desc limit 2);
end $fn$;
revoke execute on function public._demo_customers_link(uuid,uuid) from public, anon, authenticated;

-- ── ORQUESTADOR: añade _demo_customers_link al inicio de FASE 2b ─────────────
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
  perform public._demo_customers_link(_tenant, _actor);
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
  set local session_replication_role = 'origin';
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0-S7b + clientes360 · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
