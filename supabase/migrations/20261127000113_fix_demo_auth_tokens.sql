-- FIX · "Database error querying schema" al loguear usuarios demo creados por SQL.
-- GoTrue (Go) NO sabe leer NULL en las columnas de token de auth.users (espera cadena vacía ''). Los auth.users
-- creados por SQL (wudy@site.com migr 112, roster @wudy.demo migr 102) quedaron con esas columnas en NULL → el
-- login falla con 500 "Database error querying schema". Fix: fijarlas a '' para TODOS los auth-users del tenant
-- demo. Idempotente (coalesce; los ya-'' no cambian). Solo auth.users (sin guard/trigger); SOLO usuarios del demo.
update auth.users u set
  confirmation_token         = coalesce(u.confirmation_token, ''),
  recovery_token             = coalesce(u.recovery_token, ''),
  email_change               = coalesce(u.email_change, ''),
  email_change_token_new     = coalesce(u.email_change_token_new, ''),
  email_change_token_current = coalesce(u.email_change_token_current, ''),
  phone_change               = coalesce(u.phone_change, ''),
  phone_change_token         = coalesce(u.phone_change_token, ''),
  reauthentication_token     = coalesce(u.reauthentication_token, '')
where u.id in (
  select p.id from public.profiles p
  where p.tenant_id = (select id from public.tenants where is_demo_tenant = true limit 1)
);
