-- ============================================================================
-- G2-10/12 · CHECKOUT PÚBLICO respeta la revocación del token — FIX DE RAÍZ (solo-BD).
-- Idempotente. El dueño aplica.
--
-- Defecto (verificado objeto-vivo en prod, read-only, 2026-11-28):
--   create_stripe_checkout_session y create_stripe_subscription_checkout buscan la
--   factura/orden por `public_token` SIN comprobar `revoked_at` → un link de pago
--   revocado todavía genera sesión de cobro en Stripe. (invoices y tenant_landing_orders
--   tienen la columna revoked_at.)
--
-- RAÍZ: añadir `and revoked_at is null` a los 3 lookups por token.
--   El resto del cuerpo es byte-idéntico al dump de pg_get_functiondef (camino de dinero LIVE,
--   cero cambios colaterales). El monto sigue siendo server-side (invoices.balance/total,
--   tenant_landing_orders.total); G2-11 ya está mitigado (si los line_items no cuadran, loguea
--   y cae al monto autoritativo).
-- ============================================================================

create or replace function public.create_stripe_checkout_session(p_invoice_token text default null::text, p_order_token text default null::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'vault', 'extensions'
as $function$
declare _tid uuid; _amount numeric; _email text; _label text; _meta_key text; _meta_val text; _domain text;
  _sk text; _name text; _st int; _resp text; _body text;
  _order_num text; _items jsonb; _lines text; _sum bigint; _expected bigint; _tqty int;
  _ostatus text; _opaid text; _ckey text; _curl text;
begin
  if p_invoice_token is not null then
    select tenant_id, coalesce(balance,total), email, 'Factura '||coalesce(invoice_number,''), id::text
      into _tid, _amount, _email, _label, _meta_val from public.invoices
      where public_token = p_invoice_token and revoked_at is null;   -- G2-10: respeta revocación
    _meta_key := 'invoice_id';
  elsif p_order_token is not null then
    select tenant_id, total, customer_email, 'Orden '||coalesce(order_number,''), id::text, order_number, items, status, payment_status
      into _tid, _amount, _email, _label, _meta_val, _order_num, _items, _ostatus, _opaid from public.tenant_landing_orders
      where public_token = p_order_token and revoked_at is null;      -- G2-12: respeta revocación
    _meta_key := 'order_id';
  end if;
  if _tid is null then return jsonb_build_object('error','not_found'); end if;
  if p_order_token is not null and (_opaid = 'paid' or _ostatus in ('paid','refunded','canceled')) then
    return jsonb_build_object('error','already_paid');
  end if;
  if coalesce(_amount,0) <= 0 then return jsonb_build_object('error','nothing_to_pay'); end if;
  _ckey := coalesce(p_invoice_token, p_order_token);
  _expected := round(_amount*100)::bigint;
  select checkout_url into _curl from public.stripe_checkout_cache
    where token = _ckey and expected = _expected and created_at > now() - interval '15 minutes';
  if _curl is not null then return jsonb_build_object('checkout_url', _curl, 'cached', true); end if;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id=_tid and stripe_enabled;
  if _name is null then return jsonb_build_object('error','stripe_not_enabled'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name=_name limit 1;
  if _sk is null then return jsonb_build_object('error','no_secret'); end if;
  select coalesce(primary_domain, allowed_origins->>0, 'nucleoraisen.com') into _domain from public.tenants where id=_tid;
  _domain := regexp_replace(_domain, '^https?://', '');
  if _items is null or jsonb_array_length(_items) = 0 then
    _lines := null;
  else
    select coalesce(sum(greatest(coalesce(nullif(it->>'qty','')::int,1),1)),1) into _tqty
      from jsonb_array_elements(_items) it;
    select string_agg('&line_items['||(x.i-1)||'][quantity]='||x.q
             ||'&line_items['||(x.i-1)||'][price_data][currency]=usd'
             ||'&line_items['||(x.i-1)||'][price_data][unit_amount]='||x.ua
             ||'&line_items['||(x.i-1)||'][price_data][product_data][name]='||public._urlencode(x.nm)
             ||'&line_items['||(x.i-1)||'][price_data][product_data][description]='||public._urlencode('Orden '||coalesce(_order_num,'')),
             '' order by x.i), sum(x.q*x.ua)
      into _lines, _sum
      from (select i, greatest(coalesce(nullif(it->>'qty','')::int,1),1) as q,
                   round(coalesce(nullif(it->>'price','')::numeric, _amount/greatest(_tqty,1))*100)::bigint as ua,
                   coalesce(nullif(it->>'name',''), 'Servicio') as nm
            from jsonb_array_elements(_items) with ordinality t(it,i)) x;
    if _sum is distinct from _expected then
      insert into public.audit_log(tenant_id,action,entity_type,entity_id,new_values,risk_level)
        values(_tid,'stripe_line_items_mismatch','order',_meta_val::uuid,
          jsonb_build_object('sum_lines',_sum,'expected',_expected,'items',_items),'high');
      _lines := null;
    end if;
  end if;
  if _lines is null then
    _lines := '&line_items[0][quantity]=1&line_items[0][price_data][currency]=usd'
      ||'&line_items[0][price_data][unit_amount]='||_expected
      ||'&line_items[0][price_data][product_data][name]='||public._urlencode(_label);
  end if;
  _body := 'mode=payment&payment_method_types[0]=card'
    ||_lines
    ||'&success_url='||public._urlencode('https://'||_domain||'/'||(case when _meta_key='invoice_id' then 'factura' else 'orden' end)||'/'||coalesce(p_invoice_token,p_order_token)||'?paid=1')
    ||'&cancel_url='||public._urlencode('https://'||_domain||'/'||(case when _meta_key='invoice_id' then 'factura' else 'orden' end)||'/'||coalesce(p_invoice_token,p_order_token))
    ||'&metadata['||_meta_key||']='||_meta_val||'&metadata[tenant_id]='||_tid::text
    ||case when coalesce(_email,'')<>'' then '&customer_email='||public._urlencode(_email) else '' end;
  begin
    perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
    select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/checkout/sessions',
      array[http_header('Authorization','Bearer '||_sk)], 'application/x-www-form-urlencoded', _body)::http_request);
  exception when others then return jsonb_build_object('error','stripe_unreachable','detail',sqlerrm); end;
  if _st = 200 then
    insert into public.stripe_checkout_cache(token, tenant_id, expected, checkout_url, session_id)
      values(_ckey, _tid, _expected, (_resp::jsonb)->>'url', (_resp::jsonb)->>'id')
    on conflict (token) do update set expected=excluded.expected, checkout_url=excluded.checkout_url,
      session_id=excluded.session_id, created_at=now();
    return jsonb_build_object('checkout_url', (_resp::jsonb)->>'url', 'session_id', (_resp::jsonb)->>'id');
  else return jsonb_build_object('error','stripe_rejected','detail', coalesce((_resp::jsonb)->'error'->>'message','HTTP '||_st)); end if;
end $function$;

create or replace function public.create_stripe_subscription_checkout(p_order_token text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'vault', 'extensions'
as $function$
declare _tid uuid; _oid text; _amount numeric; _email text; _label text; _freq text; _domain text;
  _sk text; _name text; _ival text; _icount int; _st int; _resp text; _body text;
  _offer_id uuid; _hook numeric; _commit int; _amt_off bigint; _coupon_id text; _cresp text; _cst int; _disc text := ''; _meta text := '';
begin
  select tenant_id, id::text, total, customer_email, coalesce(items->0->>'name','Suscripción'), billing_frequency, offer_id
    into _tid, _oid, _amount, _email, _label, _freq, _offer_id
    from public.tenant_landing_orders
    where public_token=p_order_token and order_type='subscription' and revoked_at is null;   -- G2-12: respeta revocación
  if _tid is null then return jsonb_build_object('error','not_found'); end if;
  if coalesce(_amount,0) <= 0 then return jsonb_build_object('error','nothing_to_pay'); end if;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id=_tid and stripe_enabled;
  if _name is null then return jsonb_build_object('error','stripe_not_enabled'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name=_name limit 1;
  if _sk is null then return jsonb_build_object('error','no_secret'); end if;
  if _freq ~ '^\d+w$' then _ival:='week'; _icount:=left(_freq,length(_freq)-1)::int;
  elsif _freq ~ '^\d+m$' then _ival:='month'; _icount:=left(_freq,length(_freq)-1)::int;
  else _ival:='month'; _icount:=1; end if;
  if _offer_id is not null then  -- OFERTA: coupon duration=once → 1ra factura = hook, luego recurrente
    select hook_price, commitment_cycles into _hook, _commit from public.tenant_landing_offers
      where id=_offer_id and tenant_id=_tid and is_active
        and (valid_from is null or valid_from<=now()) and (valid_until is null or valid_until>=now())
        and applicable_services ? (select items->0->>'id' from public.tenant_landing_orders where public_token=p_order_token);
    if _hook is null then  -- FAIL-CLOSED: el pedido invoca una oferta que ya no aplica (vencida/inactiva/servicio
      -- no incluido). NO cobrar el precio completo en silencio: el cliente aceptó $hook, no el recurrente.
      insert into public.audit_log(tenant_id,action,entity_type,entity_id,new_values,risk_level)
        values(_tid,'offer_not_applicable_at_checkout','order',_oid::uuid,
          jsonb_build_object('offer_id',_offer_id,'amount',_amount),'medium');
      return jsonb_build_object('error','offer_not_applicable');
    end if;
    _amt_off := round((_amount - _hook)*100)::bigint;
    if _amt_off > 0 then
      begin
        perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
        select status, content into _cst, _cresp from http(('POST','https://api.stripe.com/v1/coupons',
          array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded',
          'amount_off='||_amt_off||'&currency=usd&duration=once&name='||public._urlencode('Oferta Bienvenida Ciclo 1'))::http_request);
      exception when others then return jsonb_build_object('error','stripe_coupon_failed','detail',sqlerrm); end;
      if _cst<>200 then return jsonb_build_object('error','stripe_coupon_rejected','detail',coalesce((_cresp::jsonb)->'error'->>'message','HTTP '||_cst)); end if;
      _coupon_id := (_cresp::jsonb)->>'id';
      _disc := '&discounts[0][coupon]='||_coupon_id;
      _meta := '&subscription_data[metadata][offer_id]='||_offer_id::text
        ||'&subscription_data[metadata][commitment_cycles]='||coalesce(_commit,3)
        ||'&subscription_data[metadata][first_cycle_price]='||coalesce(_hook,0)
        ||'&subscription_data[metadata][recurring_price]='||_amount||'&subscription_data[metadata][coupon_id]='||_coupon_id;
    end if;
  end if;
  select coalesce(primary_domain, allowed_origins->>0, 'nucleoraisen.com') into _domain from public.tenants where id=_tid;
  _domain := regexp_replace(_domain,'^https?://','');
  _body := 'mode=subscription&line_items[0][quantity]=1&line_items[0][price_data][currency]=usd'
    ||'&line_items[0][price_data][unit_amount]='||round(_amount*100)::bigint
    ||'&line_items[0][price_data][product_data][name]='||public._urlencode(_label)
    ||'&line_items[0][price_data][recurring][interval]='||_ival
    ||'&line_items[0][price_data][recurring][interval_count]='||_icount
    ||'&metadata[order_id]='||_oid||'&metadata[tenant_id]='||_tid::text
    ||'&subscription_data[metadata][order_id]='||_oid||'&subscription_data[metadata][tenant_id]='||_tid::text
    ||_disc||_meta
    ||'&success_url='||public._urlencode('https://'||_domain||'/orden/'||p_order_token||'?subscribed=1')
    ||'&cancel_url='||public._urlencode('https://'||_domain||'/')
    ||case when coalesce(_email,'')<>'' then '&customer_email='||public._urlencode(_email) else '' end;
  begin
    perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
    select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/checkout/sessions',
      array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded',_body)::http_request);
  exception when others then return jsonb_build_object('error','stripe_unreachable','detail',sqlerrm); end;
  if _st=200 then return jsonb_build_object('checkout_url',(_resp::jsonb)->>'url','session_id',(_resp::jsonb)->>'id');
  else return jsonb_build_object('error','stripe_rejected','detail',coalesce((_resp::jsonb)->'error'->>'message','HTTP '||_st)); end if;
end $function$;

-- VERIFICACIÓN (tras aplicar):
--   -- (a) los 3 lookups contienen 'revoked_at is null':
--   select (position('revoked_at is null' in pg_get_functiondef('public.create_stripe_checkout_session'::regproc))>0) as cs_ok,
--          (position('revoked_at is null' in pg_get_functiondef('public.create_stripe_subscription_checkout'::regproc))>0) as sub_ok;
--   -- esperado: cs_ok=true, sub_ok=true
--   -- (b) factura/orden con token válido (revoked_at null) → sigue generando checkout; token revocado → 'not_found'
