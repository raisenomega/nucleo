-- DEMO-SEED S0 · Cimientos del seed rico de la demo (tenant 9ffea055... → "Wudy Solutions LLC",
-- distribuidor/fabricante de materiales de construcción). Crea el motor re-ejecutable _seed_demo_rich
-- + el wipe idempotente + la fundación (rebrand, GL + plan de cuentas, preset fiscal PR).
-- NO siembra transacciones aún (S1+). SEGURIDAD: solo opera sobre tenants con is_demo_tenant=true.
-- Correr: select public._seed_demo_rich('9ffea055-7d2a-4fec-a61e-517d0ad79492');  (lo hace el dueño)

-- Wipe idempotente: borra TODA la data transaccional del tenant demo. Conserva config/fundación (_keep).
-- Debe llamarse con session_replication_role='replica' (triggers+FK off) — lo fija el orquestador.
create or replace function public._demo_wipe(_tenant uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare t record;
  _keep text[] := array['tenants','user_roles','profiles','demo_config','demo_protected_ids','demo_owner_sessions',
    'audit_log','guardian_events','sentinel_scans','hermes_checkpoints','ip_watchlist','rate_limit_public','notifications',
    'tenant_landing_config','tenant_themes','settings','gl_accounts','categories','tax_obligation_rules'];
begin
  for t in select c.table_name from information_schema.columns c
      where c.table_schema='public' and c.column_name='tenant_id' and c.table_name <> all(_keep)
      group by c.table_name loop
    begin execute format('delete from public.%I where tenant_id=$1', t.table_name) using _tenant;
    exception when others then null; end;
  end loop;
end $fn$;

-- Fundación: rebrand a Wudy Solutions + habilita GL + plan de cuentas + preset fiscal PR (idempotente).
create or replace function public._demo_foundation(_tenant uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  update public.tenants set display_name='Wudy Solutions LLC', legal_name='Wudy Solutions LLC', gl_enabled=true where id=_tenant;
  if not exists (select 1 from public.gl_accounts where tenant_id=_tenant) then perform public._seed_chart_of_accounts(_tenant); end if;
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

-- Orquestador re-ejecutable: valida demo → wipe+fundación (replica) → [transacciones S1+ en origin] → baseline.
create or replace function public._seed_demo_rich(_tenant uuid)
 returns text language plpgsql security definer set search_path to 'public'
as $fn$
declare _is_demo boolean;
begin
  select is_demo_tenant into _is_demo from public.tenants where id=_tenant;
  if not coalesce(_is_demo,false) then raise exception 'SEGURIDAD: _seed_demo_rich solo opera sobre un tenant demo (is_demo_tenant=true)'; end if;
  set local statement_timeout = 0;

  -- FASE 1 — wipe + fundación (triggers+FK OFF: borrado libre + rebrand sin disparar el guard demo)
  set local session_replication_role = 'replica';
  perform public._demo_wipe(_tenant);
  perform public._demo_foundation(_tenant);
  set local session_replication_role = 'origin';

  -- FASE 2 — transacciones de negocio (triggers ON → el GL se auto-postea). Se agregan por sesión:
  -- perform public._demo_masters(_tenant);   -- S1
  -- perform public._demo_crm(_tenant);       -- S2
  -- perform public._demo_sales(_tenant);     -- S3 (ancla de la curva 780k/1.8M/3M)
  -- ...

  -- FASE 3 — proteger todo el seed del reset diario (todo lo sembrado queda <= baseline)
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0 fundación · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;

revoke execute on function public._demo_wipe(uuid) from public, anon, authenticated;
revoke execute on function public._demo_foundation(uuid) from public, anon, authenticated;
revoke execute on function public._seed_demo_rich(uuid) from public, anon, authenticated;
