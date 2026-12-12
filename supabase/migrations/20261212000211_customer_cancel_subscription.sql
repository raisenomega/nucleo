-- 211 · Portal Suscripciones (R-Sub2) — cancelar desde el portal (cliente, cancel_at_period_end).
-- Gemelo de cancel_subscription (CEO) pero scoped por teléfono/email del cliente (no current_tenant()).
-- Deja de renovar al final del período actual. La reversión del descuento (si hay compromiso incompleto)
-- la dispara process_subscription_event cuando Stripe emite el canceled al final del período.
create or replace function public.customer_cancel_subscription(p_sub_id uuid)
returns jsonb language plpgsql security definer set search_path to 'public', 'vault', 'extensions'
as $function$
declare _sub text; _tid uuid; _sk text; _name text; _st int; _resp text;
begin
  -- Resolver la suscripción SOLO si pertenece a este cliente (mismo criterio que customer_subscriptions).
  select ss.stripe_subscription_id, ss.tenant_id into _sub, _tid
  from public.stripe_subscriptions ss
  where ss.id = p_sub_id and exists (
    select 1 from public.customer_profiles cp
    where cp.user_id = auth.uid() and cp.tenant_id = ss.tenant_id and (
      (nullif(regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g'), '') is not null
        and regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g') = regexp_replace(coalesce(ss.customer_phone, ''), '\D', '', 'g'))
      or (nullif(lower(coalesce(cp.email, '')), '') is not null
        and lower(cp.email) = lower(coalesce(ss.customer_email, '')))
    )
  );
  if _sub is null then return jsonb_build_object('error', 'not_found'); end if;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id = _tid and stripe_enabled;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _name limit 1;
  if _sk is null then return jsonb_build_object('error', 'no_secret'); end if;
  begin
    perform http_set_curlopt('CURLOPT_TIMEOUT_MS', '9000');
    select status, content into _st, _resp from http(('POST', 'https://api.stripe.com/v1/subscriptions/' || _sub,
      array[http_header('Authorization', 'Bearer ' || _sk)], 'application/x-www-form-urlencoded', 'cancel_at_period_end=true')::http_request);
  exception when others then return jsonb_build_object('error', 'stripe_unreachable'); end;
  if _st = 200 then
    update public.stripe_subscriptions set cancel_at_period_end = true, updated_at = now() where id = p_sub_id;
    return jsonb_build_object('ok', true);
  else
    return jsonb_build_object('error', 'stripe_rejected', 'detail', coalesce((_resp::jsonb)->'error'->>'message', 'HTTP ' || _st));
  end if;
end $function$;

revoke execute on function public.customer_cancel_subscription(uuid) from public;
grant execute on function public.customer_cancel_subscription(uuid) to authenticated;
