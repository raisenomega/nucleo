-- G14 / FORTRESS re-scan (HIGH, autorizacion-ausente):
-- Las policies de escritura del bucket público 'brand' (logos/favicons que sirve la landing)
-- sólo exigían pertenencia al tenant, así que CUALQUIER miembro (operaciones, servicio…)
-- podía subir, sobrescribir o borrar los assets de marca del tenant. El tab de marca es
-- "solo ceo" en la UI; ahora el RLS lo respalda.
--
-- Fix: añade can_access_module('settings','edit') a INSERT/UPDATE/DELETE. Esa función es la
-- misma del modelo de permisos de la app: true para ceo/superadmin (+ override por-empleado
-- de settings.edit), false para coo/operaciones/servicio. La lectura pública (brand_read_public)
-- NO se toca: los assets de marca son públicos a propósito.

begin;

drop policy if exists brand_write_tenant on storage.objects;
create policy brand_write_tenant on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'brand'
    and (storage.foldername(name))[1] = (current_tenant())::text
    and can_access_module('settings','edit')
  );

drop policy if exists brand_update_tenant on storage.objects;
create policy brand_update_tenant on storage.objects
  for update to authenticated
  using (
    bucket_id = 'brand'
    and (storage.foldername(name))[1] = (current_tenant())::text
    and can_access_module('settings','edit')
  )
  with check (
    bucket_id = 'brand'
    and (storage.foldername(name))[1] = (current_tenant())::text
    and can_access_module('settings','edit')
  );

drop policy if exists brand_delete_tenant on storage.objects;
create policy brand_delete_tenant on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'brand'
    and (storage.foldername(name))[1] = (current_tenant())::text
    and can_access_module('settings','edit')
  );

commit;
