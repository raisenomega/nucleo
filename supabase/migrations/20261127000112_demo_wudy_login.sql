-- DEMO · Credencial de marca Wudy para el ERP completo: wudy@site.com / Wudy12345.
-- Espeja a demo@nucleo.com (CEO del tenant demo) para que la gente vea el demo completo de Wudy sin teclear
-- "demo" ni "nucleo". NO toca demo@nucleo.com (sigue funcionando). SOLO opera sobre el tenant is_demo_tenant.
-- Crea auth.users + auth.identities (login por password) + profiles + user_roles(ceo). En replica para saltar
-- handle_new_user (si no, crearía un tenant trial) y los guards; idempotente (reusa por email).

do $$
declare _t uuid; _uid uuid; _email text := 'wudy@site.com'; _pw text;
begin
  select id into _t from public.tenants where is_demo_tenant = true limit 1;
  if _t is null then raise exception 'ABORT: no hay tenant demo.'; end if;

  set local session_replication_role = 'replica';   -- sin triggers (handle_new_user) ni guards
  _pw := extensions.crypt('Wudy12345', extensions.gen_salt('bf'));

  -- 1) auth.users (crea por email si no existe; si existe, re-fija password)
  select id into _uid from auth.users where lower(email) = _email;
  if _uid is null then
    _uid := gen_random_uuid();
    -- Columnas de token en '' (NO NULL): GoTrue falla al leer NULL ("Database error querying schema").
    insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change, email_change_token_new, email_change_token_current,
      phone_change, phone_change_token, reauthentication_token)
    values (_uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', _email, _pw, now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name','Wudy Demo'), now(), now(),
      '', '', '', '', '', '', '', '');
  else
    update auth.users set encrypted_password = _pw,
      email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = _uid;
  end if;

  -- 2) identity de email (necesaria para signInWithPassword)
  if not exists (select 1 from auth.identities where provider = 'email' and user_id = _uid) then
    insert into auth.identities (id, user_id, provider, provider_id, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), _uid, 'email', _uid::text,
      jsonb_build_object('sub', _uid::text, 'email', _email, 'email_verified', true, 'phone_verified', false),
      now(), now(), now());
  end if;

  -- 3) profile en el tenant demo (mirror de demo@nucleo.com)
  insert into public.profiles (id, tenant_id, email, full_name, status)
    values (_uid, _t, _email, 'Wudy Demo', 'approved')
  on conflict (id) do update set tenant_id = excluded.tenant_id, status = 'approved';

  -- 4) rol CEO (igual que demo@nucleo.com → ve todo el sistema)
  insert into public.user_roles (tenant_id, user_id, role)
    values (_t, _uid, 'ceo')
  on conflict do nothing;

  raise notice 'OK: wudy@site.com (CEO) creado en el tenant demo %.', _t;
end $$;
