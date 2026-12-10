-- FEATURE · Portal del cliente — H.1b: RPCs de apoyo del Edge portal-provision.
-- SSOT: docs-nucleo/02-portal-cliente-cuenta-login.md (§3, §6 H.1b).
--
-- El Edge portal-provision (service role) crea el usuario confirmado (auth.admin, solo vía API) y genera el
-- magic link. Estas 2 RPCs DEFINER (grant SOLO service_role) encapsulan lo que es mejor en DB:
--   1) _portal_link_profile: reconcilia el customer_profiles con el user_id (liga la fila anónima que dejó
--      _resolve_customer_by_email por email, o crea una) — idempotente, respeta los únicos (tenant,user_id)
--      y el parcial (tenant,lower(email)) where user_id is null.
--   2) _portal_send_activation: email de activación (Resend/vault), white-label (marca del tenant). Fail-safe.

create or replace function public._portal_link_profile(_tenant uuid, _email text, _user uuid)
returns uuid language plpgsql security definer set search_path = public as $fn$
declare _norm text := lower(trim(coalesce(_email,''))); _id uuid;
begin
  if _tenant is null or _user is null or _norm = '' then return null; end if;
  -- ya ligado a este usuario en este tenant → idempotente
  select id into _id from public.customer_profiles where tenant_id = _tenant and user_id = _user limit 1;
  if _id is not null then return _id; end if;
  -- fila anónima por email (la que dejó _resolve_customer_by_email) → ligar user_id
  update public.customer_profiles set user_id = _user, updated_at = now()
    where tenant_id = _tenant and user_id is null and lower(trim(email)) = _norm
    returning id into _id;
  if _id is not null then return _id; end if;
  -- ninguna → crear (source por defecto, igual que register_customer)
  begin
    insert into public.customer_profiles (tenant_id, user_id, email, is_active)
      values (_tenant, _user, _email, true) returning id into _id;
  exception when unique_violation then
    select id into _id from public.customer_profiles where tenant_id = _tenant and user_id = _user limit 1;
  end;
  return _id;
end $fn$;
revoke all on function public._portal_link_profile(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public._portal_link_profile(uuid, text, uuid) to service_role;

create or replace function public._portal_send_activation(_tenant uuid, _email text, _link text)
returns text language plpgsql security definer set search_path = public, extensions as $fn$
declare _name text; _key text; _subject text; _html text; _status int; _resp text; _cid uuid := gen_random_uuid();
begin
  if coalesce(trim(_email),'') = '' or coalesce(trim(_link),'') = '' then return 'no_input'; end if;
  select coalesce(nullif(trim(t.display_name),''), t.legal_name, 'NÚCLEO') into _name
    from public.tenants t where t.id = _tenant;
  select decrypted_secret into _key from vault.decrypted_secrets where name = 'resend_api_key';
  if _key is null then raise warning '_portal_send_activation [%] falta resend_api_key tenant=%', _cid, _tenant; return 'no_key'; end if;
  _subject := _name || ' — Activá tu portal';
  _html := '<div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#111">'
    || '<h2 style="margin:0 0 12px">' || _name || '</h2>'
    || '<p>Te creamos tu portal para ver tu recibo cuando quieras.</p>'
    || '<p style="margin:20px 0"><a href="' || _link || '" style="display:inline-block;background:#111;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Activar y ver mi recibo</a></p>'
    || '<p style="color:#666;font-size:13px">Si no reconocés esta actividad, ignorá este correo.</p></div>';
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','5000');
  select status, content into _status, _resp from http(('POST','https://api.resend.com/emails',
    array[http_header('Authorization','Bearer '||_key)], 'application/json',
    jsonb_build_object('from', _name || ' <noreply@raisen.agency>', 'to', _email, 'subject', _subject, 'html', _html)::text)::http_request);
  if _status is null or _status < 200 or _status >= 300 then
    raise warning '_portal_send_activation [%] Resend no-2xx status=% body=% tenant=%', _cid, _status, _resp, _tenant; return 'failed'; end if;
  return 'sent';
exception when others then
  raise warning '_portal_send_activation [%] EXCEPTION sqlstate=% msg=% tenant=%', _cid, sqlstate, sqlerrm, _tenant; return 'failed';
end $fn$;
revoke all on function public._portal_send_activation(uuid, text, text) from public, anon, authenticated;
grant execute on function public._portal_send_activation(uuid, text, text) to service_role;
