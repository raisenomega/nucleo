-- R7b-1 · Foto de perfil del empleado (avatar). profiles.avatar_url YA existe (migración identity);
-- aquí solo faltaba el bucket + poder subirla. Bucket PÚBLICO a propósito: la foto va en la firma de
-- correo y debe cargar en el cliente del destinatario (dato de baja sensibilidad). Escritura: cada quien
-- SOLO su carpeta <tenant>/<uid>/. Aislamiento de tenant respetado.
begin;

insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
  on conflict (id) do update set public = true;

-- Lectura pública (para que la firma cargue en el correo).
create policy avatars_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'avatars');

-- Escritura/actualización/borrado: solo el dueño de la carpeta <tenant>/<uid>/.
create policy avatars_write on storage.objects
  for all to authenticated
  using (bucket_id = 'avatars'
    and (storage.foldername(name))[1] = public.current_tenant()::text
    and (storage.foldername(name))[2] = auth.uid()::text)
  with check (bucket_id = 'avatars'
    and (storage.foldername(name))[1] = public.current_tenant()::text
    and (storage.foldername(name))[2] = auth.uid()::text);

-- Cada empleado guarda SOLO su propio avatar_url.
create or replace function public.set_my_avatar(p_url text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set avatar_url = nullif(trim(coalesce(p_url, '')), '') where id = auth.uid();
  return jsonb_build_object('ok', true);
end $$;

-- Lee el avatar de un perfil del mismo tenant (para mostrar el círculo).
create or replace function public.avatar_get(p_user uuid)
returns text language sql stable security definer set search_path = public as $$
  select avatar_url from public.profiles
  where id = p_user and tenant_id = public.current_tenant();
$$;

revoke all on function public.set_my_avatar(text) from public, anon;
revoke all on function public.avatar_get(uuid) from public, anon;
grant execute on function public.set_my_avatar(text) to authenticated;
grant execute on function public.avatar_get(uuid) to authenticated;

commit;
