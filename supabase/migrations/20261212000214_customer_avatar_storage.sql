-- 214 · Portal R6-avatar — el cliente sube su propia foto de perfil.
-- La columna customer_profiles.photo_url ya existe (migr ..190) y update_my_customer ya la whitelistea (..354).
-- Solo falta la política de STORAGE: el cliente del portal NO tiene claim tenant_id (current_tenant()=null),
-- así que la política avatars_write (de staff, pinada a current_tenant()) no le sirve. Añadimos una política
-- aditiva propia del cliente, pinada a su auth.uid(), bajo la carpeta 'customers/'. Lectura ya es pública
-- (avatars_read) — necesaria para mostrar el avatar en el portal y, a futuro, en el testimonio del landing.
-- AV-GLOBAL escanea este upload automáticamente (trigger bucket-agnóstico sobre storage.objects).
create policy avatars_customer_write on storage.objects
  for all to authenticated
  using (bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'customers'
    and (storage.foldername(name))[2] = auth.uid()::text)
  with check (bucket_id = 'avatars'
    and (storage.foldername(name))[1] = 'customers'
    and (storage.foldername(name))[2] = auth.uid()::text);
