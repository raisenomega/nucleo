-- ============================================================================
-- FF-9b.1 · CATCH-UP de meses anteriores del Optimizer IGUALA (regla dura §1-bis).
--   El mes corriente lo desbloquea la suscripción forense (FF-9 parte 1, ..155).
--   Los meses ANTERIORES se compran à-la-carte: un pago = un mes, $99 × N, SOLO
--   meses con paquete generado. Tres piezas, cero cambios de Edge (el webhook
--   platform-stripe-webhook ya rutea checkout.session.completed → process_platform_checkout
--   para mode=subscription Y mode=payment, resolviendo el tenant de metadata.tenant_id):
--     1. process_optimizer_month_unlock(tenant, months[]): desbloquea los meses pagados.
--     2. process_platform_checkout: ADEMÁS de su lógica actual, si la sesión trae
--        metadata.forense_months desbloquea esos meses (cubre el mixto y el catch-up puro).
--     3. platform_forense_checkout(months[], activate_sub, origin): crea el Checkout —
--        mixto (línea recurrente $99/mes + N líneas one-time $99) si activa la suscripción,
--        o mode=payment puro (solo one-time + recibo) si el tenant ya está suscrito.
--   Stripe: mode=subscription admite hasta 20 líneas one-time (se cobran en la 1ª factura).
-- ============================================================================
begin;

-- 1) Desbloqueo por lista de meses. DEFINER service_role-only (lo invoca el webhook).
create or replace function public.process_optimizer_month_unlock(p_tenant uuid, p_months text[])
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  if p_tenant is null or p_months is null then return; end if;
  insert into public.optimizer_entitlements (tenant_id, period_month, status, source, unlocked_at)
  select p_tenant, m::date, 'unlocked', 'stripe_catchup', now()
    from unnest(p_months) as m
   where m is not null and m <> ''
  on conflict (tenant_id, period_month) do update
    set status='unlocked', source='stripe_catchup', unlocked_at=now();
end $fn$;
revoke all on function public.process_optimizer_month_unlock(uuid, text[]) from public, anon, authenticated;
grant execute on function public.process_optimizer_month_unlock(uuid, text[]) to service_role;

-- 2) process_platform_checkout: IDÉNTICA a ..140 + desbloqueo de meses atrasados si la
--    sesión los trae en metadata.forense_months (code='forense' mixto o 'forense_catchup' puro).
create or replace function public.process_platform_checkout(p_tenant_id uuid, p_session jsonb)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _code text; _cust text; _sub text; _price text; _months text;
begin
  if p_tenant_id is null then raise exception 'tenant_id nulo en process_platform_checkout'; end if;
  _code := p_session->'metadata'->>'code';
  if _code is null or _code = '' then raise exception 'code ausente en metadata de la sesión'; end if;
  _cust := nullif(p_session->>'customer','');
  _sub  := nullif(p_session->>'subscription','');

  if _code in ('plan_starter','plan_pro','plan_enterprise') then
    select stripe_price_id into _price from public.platform_plans where plan_base = _code and active;
    insert into public.tenant_subscription
      (tenant_id, plan_base, status, stripe_customer_id, stripe_subscription_id, stripe_price_id, updated_at)
    values (p_tenant_id, _code, 'active', _cust, _sub, _price, now())
    on conflict (tenant_id) do update set
      plan_base              = excluded.plan_base,
      status                 = 'active',
      stripe_customer_id     = coalesce(excluded.stripe_customer_id, tenant_subscription.stripe_customer_id),
      stripe_subscription_id = coalesce(excluded.stripe_subscription_id, tenant_subscription.stripe_subscription_id),
      stripe_price_id        = excluded.stripe_price_id,
      updated_at             = now();
  elsif _code = 'forense' then
    update public.tenants set forense_addon_active = true where id = p_tenant_id;
  else
    -- pack_21 / email_* / forense_catchup: sin activación de flag aquí. No-op (NO fallar).
    null;
  end if;

  -- Catch-up (regla dura §1-bis): desbloquea los meses anteriores realmente pagados.
  -- Independiente del code: aplica al mixto (code='forense') y al puro (code='forense_catchup').
  _months := p_session->'metadata'->>'forense_months';
  if _months is not null and _months <> '' then
    perform public.process_optimizer_month_unlock(p_tenant_id, string_to_array(_months, ','));
  end if;
end $fn$;
revoke all on function public.process_platform_checkout(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.process_platform_checkout(uuid, jsonb) to service_role;

-- 3) Checkout del catch-up (+ opcionalmente la suscripción). CEO del tenant, patrón de
--    platform_subscription_checkout (price_data inline, secret de plataforma, metadata para el webhook).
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

  _body := 'mode='||(case when coalesce(p_activate_sub,false) then 'subscription' else 'payment' end)||_li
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
