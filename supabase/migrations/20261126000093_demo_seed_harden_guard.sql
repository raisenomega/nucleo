-- DEMO-SEED HARDEN · Defensa en profundidad: las funciones destructivas del seed (wipe/foundation)
-- REHÚSAN si el tenant no es is_demo_tenant=true. Así, ni corriéndolas a mano sobre un tenant real
-- (activo o nuevo) harían nada. _demo_masters/_demo_sales solo INSERTan y solo se alcanzan vía el
-- orquestador _seed_demo_rich (que ya tiene el guard) + están revocadas de anon/authenticated.
-- No toca _seed_trial_tenant ni ningún default global → tenants activos y por nacer intactos.

create or replace function public._demo_wipe(_tenant uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare t record;
  _keep text[] := array['tenants','user_roles','profiles','demo_config','demo_protected_ids','demo_owner_sessions',
    'audit_log','guardian_events','sentinel_scans','hermes_checkpoints','ip_watchlist','rate_limit_public','notifications',
    'tenant_landing_config','tenant_themes','settings','chart_of_accounts','categories','tax_obligation_rules'];
begin
  if not coalesce((select is_demo_tenant from public.tenants where id=_tenant), false) then
    raise exception 'SEGURIDAD: _demo_wipe solo opera sobre un tenant demo (is_demo_tenant=true)'; end if;
  for t in select c.table_name from information_schema.columns c
      where c.table_schema='public' and c.column_name='tenant_id' and c.table_name <> all(_keep)
      group by c.table_name loop
    begin execute format('delete from public.%I where tenant_id=$1', t.table_name) using _tenant;
    exception when others then null; end;
  end loop;
end $fn$;

create or replace function public._demo_foundation(_tenant uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  if not coalesce((select is_demo_tenant from public.tenants where id=_tenant), false) then
    raise exception 'SEGURIDAD: _demo_foundation solo opera sobre un tenant demo (is_demo_tenant=true)'; end if;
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
