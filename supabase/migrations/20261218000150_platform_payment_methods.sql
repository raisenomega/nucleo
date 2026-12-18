-- ============================================================================
-- R5.4a · Método de pago del TENANT frente a la PLATAFORMA (self-service en /planes).
--   Espejo de R-Pay (portal del cliente) pero contra el Stripe de PLATAFORMA:
--     · cliente = el tenant (tenant_subscription.stripe_customer_id)
--     · secreto = platform_stripe_config (no tenant_payment_config)
--     · gate = is_ceo_or_above() + current_tenant() (el dueño/CEO administra su tarjeta)
--   La publishable key (NO secreta) se devuelve junto al SetupIntent para que el CEO
--   no dependa de un RPC superadmin. Agregar tarjeta = SetupIntent (NO cobra).
-- ============================================================================
begin;

-- Asegura (o crea) el Customer de plataforma del tenant.
create or replace function public.platform_ensure_customer()
 returns text language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _tid uuid := public.current_tenant(); _cid text; _legal text;
  _sk_name text; _sk text; _st int; _resp text; _body text;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if _tid is null then raise exception 'no_tenant'; end if;
  select stripe_customer_id into _cid from public.tenant_subscription where tenant_id = _tid;
  if _cid is not null then return _cid; end if;
  select stripe_secret_vault_name into _sk_name from public.platform_stripe_config where id = 1 and stripe_enabled;
  if _sk_name is null then raise exception 'platform_stripe_not_enabled'; end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
  if _sk is null then raise exception 'no_secret'; end if;
  select legal_name into _legal from public.tenants where id = _tid;
  _body := 'metadata[tenant_id]=' || public._urlencode(_tid::text)
    || case when coalesce(_legal,'') <> '' then '&name=' || public._urlencode(_legal) else '' end;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/customers',
    array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded', _body)::http_request);
  if _st <> 200 then raise exception 'stripe customer % %', _st, _resp; end if;
  _cid := (_resp::jsonb)->>'id';
  insert into public.tenant_subscription (tenant_id, stripe_customer_id, updated_at)
    values (_tid, _cid, now())
  on conflict (tenant_id) do update set stripe_customer_id = excluded.stripe_customer_id, updated_at = now();
  return _cid;
end $fn$;

-- SetupIntent card-only + publishable key.
create or replace function public.platform_create_setup_intent()
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _cid text; _sk_name text; _sk text; _pk text; _st int; _resp text;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  _cid := public.platform_ensure_customer();
  select stripe_secret_vault_name, stripe_publishable_key into _sk_name, _pk
    from public.platform_stripe_config where id = 1 and stripe_enabled;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
  if _sk is null then raise exception 'no_secret'; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/setup_intents',
    array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded',
    'customer='||_cid||'&payment_method_types[]=card&usage=off_session')::http_request);
  if _st <> 200 then raise exception 'stripe setupintent % %', _st, _resp; end if;
  return jsonb_build_object('client_secret', (_resp::jsonb)->>'client_secret', 'publishableKey', _pk);
end $fn$;

-- Lista las tarjetas del tenant + cuál es la predeterminada.
create or replace function public.platform_list_payment_methods()
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _tid uuid := public.current_tenant(); _cid text; _sk_name text; _sk text; _resp text; _def text; _arr jsonb;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select stripe_customer_id into _cid from public.tenant_subscription where tenant_id = _tid;
  if _cid is null then return '[]'::jsonb; end if;
  select stripe_secret_vault_name into _sk_name from public.platform_stripe_config where id = 1 and stripe_enabled;
  if _sk_name is null then return '[]'::jsonb; end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
  if _sk is null then return '[]'::jsonb; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select content into _resp from http(('GET','https://api.stripe.com/v1/customers/'||_cid,
    array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  _def := (_resp::jsonb)#>>'{invoice_settings,default_payment_method}';
  select content into _resp from http(('GET','https://api.stripe.com/v1/payment_methods?customer='||_cid||'&type=card&limit=20',
    array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e->>'id', 'brand', e#>>'{card,brand}', 'last4', e#>>'{card,last4}',
    'exp_month', (e#>>'{card,exp_month}')::int, 'exp_year', (e#>>'{card,exp_year}')::int,
    'is_default', (e->>'id' = _def))), '[]'::jsonb) into _arr
  from jsonb_array_elements((_resp::jsonb)->'data') e;
  return _arr;
end $fn$;

-- Resuelve secreto + customer del tenant y confirma que p_pm es suyo.
create or replace function public.platform_pm_guard(p_pm text, out _sk text, out _cid text)
 language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _tid uuid := public.current_tenant(); _sk_name text; _resp text;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select stripe_customer_id into _cid from public.tenant_subscription where tenant_id = _tid;
  if _cid is null then raise exception 'sin customer'; end if;
  select stripe_secret_vault_name into _sk_name from public.platform_stripe_config where id = 1 and stripe_enabled;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
  if _sk is null then raise exception 'no_secret'; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select content into _resp from http(('GET','https://api.stripe.com/v1/payment_methods/'||p_pm,
    array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  if ((_resp::jsonb)->>'customer') is distinct from _cid then raise exception 'pm ajeno'; end if;
end $fn$;

create or replace function public.platform_detach_payment_method(p_pm text)
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _sk text; _cid text; _st int;
begin
  select g._sk, g._cid into _sk, _cid from public.platform_pm_guard(p_pm) g;
  select status into _st from http(('POST','https://api.stripe.com/v1/payment_methods/'||p_pm||'/detach',
    array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded','')::http_request);
  if _st <> 200 then raise exception 'detach %', _st; end if;
  return jsonb_build_object('ok', true);
end $fn$;

create or replace function public.platform_set_default_payment_method(p_pm text)
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _sk text; _cid text; _st int;
begin
  select g._sk, g._cid into _sk, _cid from public.platform_pm_guard(p_pm) g;
  select status into _st from http(('POST','https://api.stripe.com/v1/customers/'||_cid,
    array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded',
    'invoice_settings[default_payment_method]='||p_pm)::http_request);
  if _st <> 200 then raise exception 'setdefault %', _st; end if;
  return jsonb_build_object('ok', true);
end $fn$;

-- Grants: gateadas por is_ceo_or_above() adentro; nunca anon/public.
revoke all on function public.platform_ensure_customer()            from public, anon;
revoke all on function public.platform_create_setup_intent()        from public, anon;
revoke all on function public.platform_list_payment_methods()       from public, anon;
revoke all on function public.platform_pm_guard(text)               from public, anon, authenticated;  -- interno: devuelve el secreto, NUNCA llamable por authenticated
revoke all on function public.platform_detach_payment_method(text)  from public, anon;
revoke all on function public.platform_set_default_payment_method(text) from public, anon;
grant execute on function public.platform_ensure_customer()            to authenticated;
grant execute on function public.platform_create_setup_intent()        to authenticated;
grant execute on function public.platform_list_payment_methods()       to authenticated;
grant execute on function public.platform_detach_payment_method(text)  to authenticated;
grant execute on function public.platform_set_default_payment_method(text) to authenticated;

commit;
