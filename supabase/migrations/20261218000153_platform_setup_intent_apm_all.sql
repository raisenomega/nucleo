-- ============================================================================
-- R5.4a · A1.3 "Otro método" (Link/wallets/APM) del tenant frente a la PLATAFORMA.
--   Espejo del portal ..218 pero contra platform_stripe_config, gate is_ceo_or_above():
--     · platform_create_setup_intent_apm(): automatic_payment_methods SIN allow_redirects=never
--       (permite wallets/Link/redirect) → PaymentElement; devuelve {client_secret, publishableKey}.
--     · platform_list_payment_methods(): ahora lista TODOS los métodos del Customer (no solo card),
--       con `type` y brand fallback al type (idéntico al portal) para que APM se liste igual que tarjeta.
-- ============================================================================
begin;

create or replace function public.platform_create_setup_intent_apm()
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
    'customer='||_cid||'&automatic_payment_methods[enabled]=true&usage=off_session')::http_request);
  if _st <> 200 then raise exception 'stripe setupintent % %', _st, _resp; end if;
  return jsonb_build_object('client_secret', (_resp::jsonb)->>'client_secret', 'publishableKey', _pk);
end $fn$;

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
  select content into _resp from http(('GET','https://api.stripe.com/v1/payment_methods?customer='||_cid||'&limit=30',
    array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e->>'id', 'type', e->>'type',
    'brand', coalesce(e#>>'{card,brand}', e->>'type'), 'last4', e#>>'{card,last4}',
    'exp_month', (e#>>'{card,exp_month}')::int, 'exp_year', (e#>>'{card,exp_year}')::int,
    'is_default', (e->>'id' = _def))), '[]'::jsonb) into _arr
  from jsonb_array_elements((_resp::jsonb)->'data') e;
  return _arr;
end $fn$;

revoke all on function public.platform_create_setup_intent_apm() from public, anon;
grant execute on function public.platform_create_setup_intent_apm() to authenticated;
revoke all on function public.platform_list_payment_methods() from public, anon;
grant execute on function public.platform_list_payment_methods() to authenticated;

commit;
