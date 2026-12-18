-- ============================================================================
-- FF-9b.1.fix · platform_forense_checkout: desactiva Managed Payments en el Checkout
--   (managed_payments[enabled]=false), igual que platform_subscription_checkout (..131).
--   La cuenta Stripe trae Managed Payments ON por defecto, que exige tax_code en el
--   producto; con price_data inline (sin tax_code) Stripe rechazaba con 400
--   "the product tax code is missing". Con el flag el tenant paga el monto exacto,
--   sin línea de impuesto. ÚNICO cambio vs ..160: el flag en _body. Resto IDÉNTICO.
-- ============================================================================
begin;

create or replace function public.platform_forense_checkout(p_months text[], p_activate_sub boolean, p_return_origin text)
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _tid uuid := public.current_tenant(); _amount numeric; _name text; _cents bigint;
  _sk_name text; _sk text; _st int; _resp text; _body text; _li text := ''; _origin text; _m text; _idx int := 0;
  _mlist text := coalesce(array_to_string(p_months, ','), '');
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if _tid is null then return jsonb_build_object('error','no_tenant'); end if;
  if not coalesce(p_activate_sub,false) and (p_months is null or array_length(p_months,1) is null)
    then return jsonb_build_object('error','nothing_to_buy'); end if;
  if coalesce(array_length(p_months,1),0) > 20 then return jsonb_build_object('error','too_many_months'); end if;
  select a.amount, a.name into _amount, _name from public.platform_addons a where a.addon_code = 'forense' and a.active;
  if _amount is null then return jsonb_build_object('error','unknown_code'); end if;
  _cents := round(_amount*100)::bigint;
  select stripe_secret_vault_name into _sk_name from public.platform_stripe_config where id = 1 and stripe_enabled;
  if _sk_name is null then return jsonb_build_object('error','platform_stripe_not_enabled'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
  if _sk is null then return jsonb_build_object('error','no_secret'); end if;
  _origin := regexp_replace(coalesce(nullif(p_return_origin,''), 'https://app.nucleoraisen.com'), '/+$', '');

  -- Línea recurrente de la suscripción (solo si se activa el mes corriente).
  if coalesce(p_activate_sub,false) then
    _li := _li || '&line_items['||_idx||'][quantity]=1&line_items['||_idx||'][price_data][currency]=usd'
      ||'&line_items['||_idx||'][price_data][unit_amount]='||_cents
      ||'&line_items['||_idx||'][price_data][product_data][name]='||public._urlencode(_name)
      ||'&line_items['||_idx||'][price_data][recurring][interval]=month&line_items['||_idx||'][price_data][recurring][interval_count]=1';
    _idx := _idx + 1;
  end if;
  -- Una línea one-time $99 por cada mes anterior marcado.
  if p_months is not null then
    foreach _m in array p_months loop
      if _m is not null and _m <> '' then
        _li := _li || '&line_items['||_idx||'][quantity]=1&line_items['||_idx||'][price_data][currency]=usd'
          ||'&line_items['||_idx||'][price_data][unit_amount]='||_cents
          ||'&line_items['||_idx||'][price_data][product_data][name]='||public._urlencode(_name||' '||to_char(_m::date,'Mon YYYY'));
        _idx := _idx + 1;
      end if;
    end loop;
  end if;

  -- managed_payments[enabled]=false: precio plano sin tax_code (si no, Stripe 400 "product tax code is missing").
  _body := 'mode='||(case when coalesce(p_activate_sub,false) then 'subscription' else 'payment' end)
    ||'&managed_payments[enabled]=false'||_li
    ||'&metadata[tenant_id]='||_tid::text
    ||'&metadata[code]='||(case when coalesce(p_activate_sub,false) then 'forense' else 'forense_catchup' end)
    ||'&metadata[forense_months]='||public._urlencode(_mlist);
  if coalesce(p_activate_sub,false) then
    _body := _body||'&subscription_data[metadata][tenant_id]='||_tid::text
      ||'&subscription_data[metadata][code]=forense'
      ||'&subscription_data[metadata][forense_months]='||public._urlencode(_mlist);
  else
    _body := _body||'&invoice_creation[enabled]=true';  -- recibo/factura para el pago one-time
  end if;
  _body := _body||'&success_url='||public._urlencode(_origin||'/forense?checkout=success')
    ||'&cancel_url='||public._urlencode(_origin||'/forense');

  begin
    perform http_set_curlopt('CURLOPT_TIMEOUT_MS', '9000');
    select status, content into _st, _resp from http(('POST', 'https://api.stripe.com/v1/checkout/sessions',
      array[http_header('Authorization', 'Bearer '||_sk)], 'application/x-www-form-urlencoded', _body)::http_request);
  exception when others then return jsonb_build_object('error','stripe_unreachable','detail',sqlerrm); end;
  if _st = 200 then return jsonb_build_object('checkout_url', (_resp::jsonb)->>'url');
  else return jsonb_build_object('error','stripe_rejected','detail',coalesce((_resp::jsonb)->'error'->>'message','HTTP '||coalesce(_st,0)::text)); end if;
end $fn$;
revoke all on function public.platform_forense_checkout(text[], boolean, text) from public, anon;
grant execute on function public.platform_forense_checkout(text[], boolean, text) to authenticated;

commit;
