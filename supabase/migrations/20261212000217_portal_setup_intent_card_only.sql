-- R-Pay2.1: SetupIntent SOLO tarjeta (sin Link/wallets).
-- Motivo: con automatic_payment_methods, Stripe Link guardaba la tarjeta en el MONEDERO PERSONAL del
-- usuario (cuenta Link), NO como PaymentMethod del Customer → portal_list_payment_methods (type=card)
-- no la veía y el cliente no podía verla/administrarla. Con payment_method_types=card la tarjeta queda
-- attached al Customer como type=card → aparece en la lista, se puede añadir varias, predeterminar y eliminar.
-- CREATE OR REPLACE (misma firma) preserva privilegios; se re-asegura el sellado igual.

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
    'customer='||_cid||'&payment_method_types[]=card&usage=off_session')::http_request);
  if _st <> 200 then raise exception 'stripe setupintent % %', _st, _resp; end if;
  return jsonb_build_object('client_secret', (_resp::jsonb)->>'client_secret');
end $$;

revoke execute on function public.portal_create_setup_intent() from public, anon;
grant execute on function public.portal_create_setup_intent() to authenticated;
