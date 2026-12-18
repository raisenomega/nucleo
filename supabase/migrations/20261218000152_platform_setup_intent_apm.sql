-- ============================================================================
-- R5.4a · FIX SetupIntent de plataforma: Stripe rechaza payment_method_types[] (400,
--   "no longer supported") en la cuenta de PLATAFORMA (dynamic payment methods).
--   Reemplazo por automatic_payment_methods[enabled]=true + allow_redirects=never:
--     · card-safe: AddCardForm usa CardElement + confirmCardSetup (NO Stripe Link),
--       así la tarjeta se adjunta al Customer del comercio (listable/administrable),
--       sin el problema de monedero-Link que motivó al portal (..217, cuenta BYOK).
--     · allow_redirects=never: ningún método con redirección.
--   Solo cambia la línea del body del SetupIntent; gate/grants idénticos a ..150.
-- ============================================================================
begin;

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
    'customer='||_cid||'&automatic_payment_methods[enabled]=true&automatic_payment_methods[allow_redirects]=never&usage=off_session')::http_request);
  if _st <> 200 then raise exception 'stripe setupintent % %', _st, _resp; end if;
  return jsonb_build_object('client_secret', (_resp::jsonb)->>'client_secret', 'publishableKey', _pk);
end $fn$;

-- Grants idénticos a ..150 (gate is_ceo_or_above() adentro; no retorna secreto).
revoke all on function public.platform_create_setup_intent() from public, anon;
grant execute on function public.platform_create_setup_intent() to authenticated;

commit;
