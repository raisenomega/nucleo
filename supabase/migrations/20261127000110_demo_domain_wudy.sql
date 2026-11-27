-- DEMO · Activa el dominio público wudy.site (Hostinger) para el tenant demo Wudy Solutions LLC.
-- Reemplaza el dominio viejo (vitalmotionpr.com, del rebrand) y cablea las DOS rutas de resolución:
--   • allowed_origins  → _landing_resolve_tenant (contenido del storefront: home/catálogo/servicios/legales/órdenes)
--   • primary_domain   → brand_by_hostname (branding pre-login) + links públicos factura/orden/cotización
-- SEGURIDAD: SOLO toca tenants con is_demo_tenant=true (nunca un tenant activo ni uno por nacer). Idempotente.
-- NOTA: esto es necesario pero NO suficiente — falta (a) añadir wudy.site+www al proyecto Vercel de apps/web
-- y (b) apuntar el DNS en Hostinger a Vercel. Ver playbook en el PR / sesión.

do $$
declare _n int;
begin
  -- El trigger _demo_write_guard bloquea escrituras sobre un tenant demo salvo superadmin/owner.
  -- Impersonamos superadmin SOLO en esta transacción (set_config is_local=true → se descarta al cerrar).
  -- Gotcha G2: is_superadmin() lee el claim 'user_role' (no 'role'); incluimos ambos por robustez.
  perform set_config('request.jwt.claims',
    json_build_object('user_role','superadmin','role','superadmin')::text, true);

  -- Guarda anti-colisión: wudy.site no puede pertenecer ya a un tenant NO-demo (índice único en primary_domain).
  if exists (
    select 1 from public.tenants
     where lower(primary_domain) = 'wudy.site' and coalesce(is_demo_tenant,false) = false
  ) then
    raise exception 'ABORT: wudy.site ya está asignado a un tenant activo (primary_domain). Revisar antes de continuar.';
  end if;

  update public.tenants
     set allowed_origins = '["wudy.site","www.wudy.site"]'::jsonb,
         primary_domain  = 'wudy.site',
         landing_enabled = true
   where is_demo_tenant = true;

  get diagnostics _n = row_count;
  if _n = 0 then
    raise exception 'ABORT: no se encontró ningún tenant demo (is_demo_tenant=true).';
  end if;
  raise notice 'OK: wudy.site activado en % tenant(s) demo.', _n;
end $$;
