-- R-Pay1: Stripe Customer + SetupIntent para guardar tarjeta del cliente del portal.
-- El cliente del portal NO tiene claim tenant_id; su tenant sale de customer_profiles por auth.uid().
-- Llamadas a Stripe desde Postgres via http (mismo patron que create_stripe_checkout_session),
-- con el secreto del tenant desde tenant_payment_config.stripe_secret_vault_name -> vault.decrypted_secrets.

alter table public.customer_profiles add column if not exists stripe_customer_id text;

-- Crea/recupera el Stripe Customer del cliente autenticado; devuelve el id.
create or replace function public.portal_ensure_stripe_customer()
  returns text language plpgsql security definer set search_path to 'public','vault','extensions' as $$
declare _uid uuid := auth.uid(); _cp record; _name text; _sk text; _cid text; _st int; _resp text; _body text;
begin
  if _uid is null then raise exception 'no auth'; end if;
  select id, tenant_id, email, full_name, phone, stripe_customer_id into _cp
    from public.customer_profiles where user_id = _uid limit 1;
  if _cp.id is null then raise exception 'sin perfil'; end if;
  if _cp.stripe_customer_id is not null then return _cp.stripe_customer_id; end if;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id = _cp.tenant_id and stripe_enabled;
  if _name is null then raise exception 'pago no configurado'; end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _name limit 1;
  if _sk is null then raise exception 'sin secreto'; end if;
  _body := 'metadata[customer_profile_id]=' || public._urlencode(_cp.id::text)
    || '&metadata[tenant_id]=' || public._urlencode(_cp.tenant_id::text)
    || case when coalesce(_cp.email,'') <> '' then '&email=' || public._urlencode(_cp.email) else '' end
    || case when coalesce(_cp.full_name,'') <> '' then '&name=' || public._urlencode(_cp.full_name) else '' end
    || case when coalesce(_cp.phone,'') <> '' then '&phone=' || public._urlencode(_cp.phone) else '' end;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/customers',
    array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded', _body)::http_request);
  if _st <> 200 then raise exception 'stripe customer % %', _st, _resp; end if;
  _cid := (_resp::jsonb)->>'id';
  update public.customer_profiles set stripe_customer_id = _cid, updated_at = now() where id = _cp.id;
  return _cid;
end $$;

-- Crea un SetupIntent (tarjeta + wallets, usage off_session) para el Customer del cliente; devuelve client_secret.
create or replace function public.portal_create_setup_intent()
  returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions' as $$
declare _uid uuid := auth.uid(); _tid uuid; _cid text; _name text; _sk text; _st int; _resp text;
begin
  if _uid is null then raise exception 'no auth'; end if;
  _cid := public.portal_ensure_stripe_customer();
  select tenant_id into _tid from public.customer_profiles where user_id = _uid limit 1;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id = _tid and stripe_enabled;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _name limit 1;
  if _sk is null then raise exception 'sin secreto'; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/setup_intents',
    array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded',
    'customer='||_cid||'&automatic_payment_methods[enabled]=true&usage=off_session')::http_request);
  if _st <> 200 then raise exception 'stripe setupintent % %', _st, _resp; end if;
  return jsonb_build_object('client_secret', (_resp::jsonb)->>'client_secret');
end $$;

-- Sellado: nunca PUBLIC/anon (gotcha: CREATE reintroduce EXECUTE a PUBLIC); solo authenticated.
revoke execute on function public.portal_ensure_stripe_customer() from public, anon;
revoke execute on function public.portal_create_setup_intent() from public, anon;
grant execute on function public.portal_ensure_stripe_customer() to authenticated;
grant execute on function public.portal_create_setup_intent() to authenticated;
