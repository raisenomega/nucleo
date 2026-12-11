-- STRIPE-CURRENCY-1 · Moneda de checkout configurable por tenant (USD + LATAM).
-- SSOT: docs-nucleo/DEUDAS.md (STRIPE-CURRENCY-1). El dueño aplica.
--
-- DEFECTO: create_stripe_checkout_session / create_stripe_subscription_checkout fijaban
-- `[price_data][currency]=usd` (y el cupón de oferta) → toda cotización/orden se cobraba en USD aunque
-- el tenant operara en otra moneda. Toda la cadena (products/packages/orders) nacía 'USD' por defecto.
--
-- FIX (slice completo):
--   (a) tenant_payment_config.default_currency (allowlist USD + LATAM; lowercase ISO-4217 estilo Stripe).
--   (b) set_stripe_currency(p_currency) — RPC definer, gate is_ceo_or_above, valida contra allowlist.
--   (c) get_stripe_config devuelve defaultCurrency (para el selector de UI).
--   (d) _public_create_order hereda la moneda del tenant (ya no 'USD' clavado).
--   (e) ambos checkouts resuelven _cur (orden usa su propia currency si existe, si no la del tenant) y
--       _mult (zero-decimal: CLP/PYG → 1, resto → 100; Stripe NO multiplica x100 las zero-decimal).
-- El webhook (process_checkout_completed) ya registraba la currency que devuelve Stripe → sin cambios.

-- (a) columna + allowlist
alter table public.tenant_payment_config add column if not exists default_currency text not null default 'usd';
alter table public.tenant_payment_config drop constraint if exists tpc_default_currency_chk;
alter table public.tenant_payment_config add constraint tpc_default_currency_chk
  check (default_currency in ('usd','mxn','brl','ars','clp','cop','pen','dop','gtq','crc','uyu','bob','pyg','hnl','nio','pab'));

-- (b) set_stripe_currency
create or replace function public.set_stripe_currency(p_currency text)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
declare _cur text := lower(trim(coalesce(p_currency,'')));
begin
  if not is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if _cur not in ('usd','mxn','brl','ars','clp','cop','pen','dop','gtq','crc','uyu','bob','pyg','hnl','nio','pab') then
    return jsonb_build_object('saved',false,'error','Moneda no soportada'); end if;
  update public.tenant_payment_config set default_currency=_cur, updated_at=now() where tenant_id=current_tenant();
  if not found then insert into public.tenant_payment_config(tenant_id, default_currency) values(current_tenant(), _cur); end if;
  return jsonb_build_object('saved',true,'currency',_cur);
end $fn$;
revoke execute on function public.set_stripe_currency(text) from public, anon;
grant execute on function public.set_stripe_currency(text) to authenticated;

-- (c) get_stripe_config + defaultCurrency
create or replace function public.get_stripe_config()
 returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
declare _c record;
begin
  if not is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select * into _c from public.tenant_payment_config where tenant_id = current_tenant();
  if _c.tenant_id is null then return jsonb_build_object('configured', false, 'defaultCurrency', 'usd'); end if;
  return jsonb_build_object('configured', true, 'stripeEnabled', _c.stripe_enabled, 'mode', _c.stripe_mode,
    'publishableKey', _c.stripe_publishable_key, 'accountId', _c.stripe_account_id, 'testMode', _c.stripe_test_mode,
    'lastValidatedAt', _c.stripe_last_validated_at, 'validationError', _c.stripe_validation_error,
    'acceptCard', _c.accept_card, 'acceptAch', _c.accept_ach, 'hasSecret', _c.stripe_secret_vault_name is not null,
    'hasWebhook', _c.stripe_webhook_vault_name is not null, 'catalogLastSyncedAt', _c.catalog_last_synced_at,
    'catalogSyncStatus', _c.catalog_sync_status, 'defaultCurrency', coalesce(_c.default_currency,'usd'));
end $fn$;

-- (d) _public_create_order hereda la moneda del tenant (byte-idéntico a ..319 salvo la currency del INSERT).
create or replace function public._public_create_order(_hostname text, _payload jsonb, _client_ip text)
 returns jsonb language plpgsql security definer set search_path to 'public', 'extensions'
as $function$
declare _t uuid; _form record; _pm record; _valid jsonb; _calc jsonb; _idem uuid; _ex record;
        _items jsonb := coalesce(_payload->'items','[]'::jsonb); _cf jsonb := coalesce(_payload->'custom_fields','{}'::jsonb);
        _pmk text := _payload->>'payment_method_key'; _coupon text := nullif(_payload->>'coupon_code','');
        _ctotal numeric; _stotal numeric; _id uuid; _num text; _otype text; _freq text; _cid uuid; _nm text; _tok text; _cur text;
begin
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null then return jsonb_build_object('status','error','code','invalid_origin'); end if;
  if not public._landing_rl('order:'||coalesce(_client_ip,'')||':'||coalesce(_hostname,''), 5) then
    return jsonb_build_object('status','error','code','rate_limited'); end if;
  select * into _form from public.tenant_order_forms where id=(_payload->>'form_id')::uuid and tenant_id=_t and is_active;
  if not found then return jsonb_build_object('status','error','code','form_invalid'); end if;
  _idem := nullif(_payload->>'idempotency_key','')::uuid;
  if _idem is not null then
    select id, order_number, public_token into _ex from public.tenant_landing_orders where idempotency_key=_idem and tenant_id=_t;
    if found then return jsonb_build_object('status','ok','order_number',_ex.order_number,'order_id',_ex.id,'public_token',_ex.public_token,'idempotent',true); end if;
  end if;
  if _pmk = 'stripe' then
    if not exists (select 1 from public.tenant_payment_config where tenant_id=_t and stripe_enabled) then
      return jsonb_build_object('status','error','code','payment_method_invalid'); end if;
  else
    select * into _pm from public.tenant_payment_methods where tenant_id=_t and method_key=_pmk and is_active;
    if not found then return jsonb_build_object('status','error','code','payment_method_invalid'); end if;
  end if;
  _valid := public.validate_order_form_data(_form.id, _cf);
  if not (_valid->>'valid')::boolean then return jsonb_build_object('status','error','code','form_invalid','errors',_valid->'errors'); end if;
  if _coupon is not null and not exists (select 1 from public.tenant_coupons where tenant_id=_t and code=_coupon and is_active and (expires_at is null or expires_at>now()) and (max_uses is null or current_uses<max_uses)) then
    return jsonb_build_object('status','error','code','coupon_invalid'); end if;
  _calc := public._public_price_order(_t, _items, _cf, _coupon);
  _stotal := (_calc->>'total')::numeric;
  _ctotal := nullif(_payload->>'client_total','')::numeric;
  if _ctotal is not null and abs(_ctotal - _stotal) > 0.01 then
    insert into public.tenant_audit_log(tenant_id,entity_type,action,changes)
      values(_t,'order_total_mismatch','reject',jsonb_build_object('client',_ctotal,'server',_stotal,'ip',_client_ip,'items',_items));
    return jsonb_build_object('status','error','code','total_mismatch'); end if;
  _freq := nullif(_cf->>'frequency','');
  _otype := case when _freq is not null then 'subscription' else 'one_time' end;
  _nm := coalesce(nullif(trim(coalesce(_cf->>'name', trim(coalesce(_cf->>'firstName','')||' '||coalesce(_cf->>'lastName','')))),''),'Cliente web');
  _num := public.next_order_number(_t);
  select upper(coalesce(default_currency,'usd')) into _cur from public.tenant_payment_config where tenant_id=_t;
  _cur := coalesce(_cur,'USD');
  insert into public.tenant_landing_orders(tenant_id,order_number,status,payment_method_key,payment_status,order_type,billing_frequency,form_id,
    customer_name,customer_email,customer_phone,customer_address,items,custom_fields,pricing_breakdown,
    subtotal,tax,shipping,discount,total,currency,idempotency_key,source_ip,source_hostname,user_agent,referrer)
  values(_t,_num,'pending',_pmk,'unpaid',_otype,_freq,_form.id,_nm,_cf->>'email',_cf->>'phone',
    jsonb_build_object('address',_cf->>'address','unit',_cf->>'unit','city',_cf->>'city','state',_cf->>'state','zip',_cf->>'zip'),
    _items,_cf,_calc,(_calc->>'subtotal')::numeric,(_calc->>'tax')::numeric,(_calc->>'shipping')::numeric,(_calc->>'discount')::numeric,
    _stotal,_cur,_idem,_client_ip,_hostname,_payload->>'user_agent',_payload->>'referrer')
  returning id, public_token into _id, _tok;
  if _coupon is not null then
    select id into _cid from public.tenant_coupons where tenant_id=_t and code=_coupon and is_active;
    if _cid is not null then insert into public.coupon_redemptions(tenant_id,coupon_id,order_id) values(_t,_cid,_id); end if;
  end if;
  return jsonb_build_object('status','ok','order_number',_num,'order_id',_id,'public_token',_tok);
end $function$;

-- (e) create_stripe_checkout_session — moneda del tenant/orden + multiplicador zero-decimal.
create or replace function public.create_stripe_checkout_session(p_invoice_token text default null::text, p_order_token text default null::text)
 returns jsonb language plpgsql security definer set search_path to 'public', 'vault', 'extensions'
as $function$
declare _tid uuid; _amount numeric; _email text; _label text; _meta_key text; _meta_val text; _domain text;
  _sk text; _name text; _st int; _resp text; _body text;
  _order_num text; _items jsonb; _lines text; _sum bigint; _expected bigint; _tqty int;
  _ostatus text; _opaid text; _ckey text; _curl text; _ocur text; _cur text; _mult int;
begin
  if p_invoice_token is not null then
    select tenant_id, coalesce(balance,total), email, 'Factura '||coalesce(invoice_number,''), id::text
      into _tid, _amount, _email, _label, _meta_val from public.invoices
      where public_token = p_invoice_token and revoked_at is null;
    _meta_key := 'invoice_id';
  elsif p_order_token is not null then
    select tenant_id, total, customer_email, 'Orden '||coalesce(order_number,''), id::text, order_number, items, status, payment_status, currency
      into _tid, _amount, _email, _label, _meta_val, _order_num, _items, _ostatus, _opaid, _ocur from public.tenant_landing_orders
      where public_token = p_order_token and revoked_at is null;
    _meta_key := 'order_id';
  end if;
  if _tid is null then return jsonb_build_object('error','not_found'); end if;
  if p_order_token is not null and (_opaid = 'paid' or _ostatus in ('paid','refunded','canceled')) then
    return jsonb_build_object('error','already_paid');
  end if;
  if coalesce(_amount,0) <= 0 then return jsonb_build_object('error','nothing_to_pay'); end if;
  select lower(coalesce(default_currency,'usd')) into _cur from public.tenant_payment_config where tenant_id=_tid;
  if _ocur is not null and trim(_ocur) <> '' then _cur := lower(trim(_ocur)); end if;
  _cur := coalesce(_cur,'usd');
  _mult := case when _cur in ('clp','pyg') then 1 else 100 end;
  _ckey := coalesce(p_invoice_token, p_order_token);
  _expected := round(_amount*_mult)::bigint;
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
             ||'&line_items['||(x.i-1)||'][price_data][currency]='||_cur
             ||'&line_items['||(x.i-1)||'][price_data][unit_amount]='||x.ua
             ||'&line_items['||(x.i-1)||'][price_data][product_data][name]='||public._urlencode(x.nm)
             ||'&line_items['||(x.i-1)||'][price_data][product_data][description]='||public._urlencode('Orden '||coalesce(_order_num,'')),
             '' order by x.i), sum(x.q*x.ua)
      into _lines, _sum
      from (select i, greatest(coalesce(nullif(it->>'qty','')::int,1),1) as q,
                   round(coalesce(nullif(it->>'price','')::numeric, _amount/greatest(_tqty,1))*_mult)::bigint as ua,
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
    _lines := '&line_items[0][quantity]=1&line_items[0][price_data][currency]='||_cur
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

-- (e) create_stripe_subscription_checkout — moneda del tenant/orden; cupón en la MISMA moneda; zero-decimal.
create or replace function public.create_stripe_subscription_checkout(p_order_token text)
 returns jsonb language plpgsql security definer set search_path to 'public', 'vault', 'extensions'
as $function$
declare _tid uuid; _oid text; _amount numeric; _email text; _label text; _freq text; _domain text;
  _sk text; _name text; _ival text; _icount int; _st int; _resp text; _body text;
  _offer_id uuid; _hook numeric; _commit int; _amt_off bigint; _coupon_id text; _cresp text; _cst int; _disc text := ''; _meta text := '';
  _ocur text; _cur text; _mult int;
begin
  select tenant_id, id::text, total, customer_email, coalesce(items->0->>'name','Suscripción'), billing_frequency, offer_id, currency
    into _tid, _oid, _amount, _email, _label, _freq, _offer_id, _ocur
    from public.tenant_landing_orders
    where public_token=p_order_token and order_type='subscription' and revoked_at is null;
  if _tid is null then return jsonb_build_object('error','not_found'); end if;
  if coalesce(_amount,0) <= 0 then return jsonb_build_object('error','nothing_to_pay'); end if;
  select lower(coalesce(default_currency,'usd')) into _cur from public.tenant_payment_config where tenant_id=_tid;
  if _ocur is not null and trim(_ocur) <> '' then _cur := lower(trim(_ocur)); end if;
  _cur := coalesce(_cur,'usd');
  _mult := case when _cur in ('clp','pyg') then 1 else 100 end;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id=_tid and stripe_enabled;
  if _name is null then return jsonb_build_object('error','stripe_not_enabled'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name=_name limit 1;
  if _sk is null then return jsonb_build_object('error','no_secret'); end if;
  if _freq ~ '^\d+w$' then _ival:='week'; _icount:=left(_freq,length(_freq)-1)::int;
  elsif _freq ~ '^\d+m$' then _ival:='month'; _icount:=left(_freq,length(_freq)-1)::int;
  else _ival:='month'; _icount:=1; end if;
  if _offer_id is not null then
    select hook_price, commitment_cycles into _hook, _commit from public.tenant_landing_offers
      where id=_offer_id and tenant_id=_tid and is_active
        and (valid_from is null or valid_from<=now()) and (valid_until is null or valid_until>=now())
        and applicable_services ? (select items->0->>'id' from public.tenant_landing_orders where public_token=p_order_token);
    if _hook is null then
      insert into public.audit_log(tenant_id,action,entity_type,entity_id,new_values,risk_level)
        values(_tid,'offer_not_applicable_at_checkout','order',_oid::uuid,
          jsonb_build_object('offer_id',_offer_id,'amount',_amount),'medium');
      return jsonb_build_object('error','offer_not_applicable');
    end if;
    _amt_off := round((_amount - _hook)*_mult)::bigint;
    if _amt_off > 0 then
      begin
        perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
        select status, content into _cst, _cresp from http(('POST','https://api.stripe.com/v1/coupons',
          array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded',
          'amount_off='||_amt_off||'&currency='||_cur||'&duration=once&name='||public._urlencode('Oferta Bienvenida Ciclo 1'))::http_request);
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
  _body := 'mode=subscription&line_items[0][quantity]=1&line_items[0][price_data][currency]='||_cur
    ||'&line_items[0][price_data][unit_amount]='||round(_amount*_mult)::bigint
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
