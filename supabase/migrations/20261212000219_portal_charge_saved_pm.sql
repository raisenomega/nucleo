-- R-Pay3.1: primitivo INTERNO de cobro off_session con el PM guardado del cliente.
-- MONEY-CRITICAL: NO se otorga a authenticated/anon — solo lo llaman piezas DEFINER (3.2 suscripción / 3.3 factura)
-- con el monto resuelto de una fuente confiable; el cliente NUNCA fija el monto. Patrón http+Vault (como la reversión).
-- Devuelve JSON honesto: succeeded | requires_action (SCA, necesita on_session) | failed (code+message reales).
-- Idempotencia: Idempotency-Key en Stripe + stripe_payments.stripe_payment_intent_id único (on conflict do nothing).
create or replace function public.portal_charge_saved_pm(
  p_tenant_id uuid, p_stripe_customer_id text, p_amount_cents bigint, p_currency text,
  p_description text, p_idempotency_key text, p_payment_method text default null,
  p_landing_order_id uuid default null, p_metadata jsonb default '{}'::jsonb)
  returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions' as $$
declare _name text; _sk text; _pm text := p_payment_method; _st int; _resp text; _j jsonb; _pi text; _status text;
begin
  if coalesce(p_amount_cents,0) <= 0 then return jsonb_build_object('ok',false,'status','bad_amount'); end if;
  if p_stripe_customer_id is null then return jsonb_build_object('ok',false,'status','no_customer'); end if;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id = p_tenant_id and stripe_enabled;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _name limit 1;
  if _sk is null then return jsonb_build_object('ok',false,'status','no_config'); end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  -- Resolver PM: el pasado, o el predeterminado del customer, o la primera tarjeta.
  if _pm is null then
    select content into _resp from http(('GET','https://api.stripe.com/v1/customers/'||p_stripe_customer_id,
      array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
    _pm := (_resp::jsonb)#>>'{invoice_settings,default_payment_method}';
  end if;
  if _pm is null then
    select (content::jsonb->'data'->0->>'id') into _pm from http(('GET',
      'https://api.stripe.com/v1/payment_methods?customer='||p_stripe_customer_id||'&limit=1',
      array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  end if;
  if _pm is null then return jsonb_build_object('ok',false,'status','no_pm'); end if;
  -- Cobro off_session (confirm=true). Idempotency-Key evita doble cargo en reintentos.
  select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/payment_intents',
    array[http_header('Authorization','Bearer '||_sk), http_header('Idempotency-Key', p_idempotency_key)],
    'application/x-www-form-urlencoded',
    'amount='||p_amount_cents||'&currency='||coalesce(p_currency,'usd')||'&customer='||p_stripe_customer_id||
    '&payment_method='||_pm||'&off_session=true&confirm=true&description='||public._urlencode(coalesce(p_description,'')))::http_request);
  _j := _resp::jsonb;
  if _st = 200 then
    _pi := _j->>'id'; _status := _j->>'status';
    if _status = 'succeeded' then
      insert into public.stripe_payments(tenant_id, stripe_payment_intent_id, landing_order_id, amount, currency, status, payment_method_type, metadata)
        values(p_tenant_id, _pi, p_landing_order_id, p_amount_cents/100.0, coalesce(p_currency,'usd'), 'succeeded', 'card',
          p_metadata || jsonb_build_object('off_session', true, 'payment_method', _pm))
        on conflict (stripe_payment_intent_id) do nothing;
      return jsonb_build_object('ok',true,'status','succeeded','payment_intent',_pi,'amount',p_amount_cents/100.0);
    end if;
    return jsonb_build_object('ok',false,'status',coalesce(_status,'unknown'),'payment_intent',_pi);
  end if;
  -- Fallo honesto: 402 tarjeta rechazada o SCA requerida (authentication_required → requires_action).
  _status := case when (_j#>>'{error,code}') = 'authentication_required' then 'requires_action' else 'failed' end;
  insert into public.audit_log(tenant_id, action, entity_type, entity_id, new_values, risk_level)
    values(p_tenant_id, 'offsession_charge_failed', 'order', p_landing_order_id,
      jsonb_build_object('http',_st,'code',_j#>>'{error,code}','message',_j#>>'{error,message}','amount',p_amount_cents), 'high');
  return jsonb_build_object('ok',false,'status',_status,'code',_j#>>'{error,code}','message',_j#>>'{error,message}',
    'payment_intent',_j#>>'{error,payment_intent,id}');
end $$;

revoke execute on function public.portal_charge_saved_pm(uuid,text,bigint,text,text,text,text,uuid,jsonb) from public, anon, authenticated;
