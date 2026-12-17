-- ============================================================================
-- R5.2-C · CHECKOUT real de suscripción plataforma→tenant (MODO PRUEBA primero).
--   platform_subscription_checkout(p_code, p_return_origin): el CEO del tenant
--   activa un plan/add-on desde /planes. Resuelve monto+nombre del catálogo
--   (platform_plans por plan_base, o platform_addons por addon_code), lee el
--   secret de plataforma (platform_stripe_config; test o live según la key
--   guardada) y crea un Checkout Session mode=subscription con price_data
--   recurrente INLINE (sin exigir price_id de test). metadata.tenant_id + code
--   para que el webhook (próxima rodaja) active el plan. No muta nada local.
-- ============================================================================
begin;

create or replace function public.platform_subscription_checkout(p_code text, p_return_origin text)
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _tid uuid := public.current_tenant(); _amount numeric; _name text;
  _sk_name text; _sk text; _st int; _resp text; _body text; _origin text;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if _tid is null then return jsonb_build_object('error','no_tenant'); end if;
  select p.amount, 'NÚCLEO '||initcap(replace(p.plan_base,'plan_','')) into _amount, _name
    from public.platform_plans p where p.plan_base = p_code and p.active;
  if _amount is null then
    select a.amount, a.name into _amount, _name from public.platform_addons a where a.addon_code = p_code and a.active;
  end if;
  if _amount is null then return jsonb_build_object('error','unknown_code'); end if;
  select stripe_secret_vault_name into _sk_name from public.platform_stripe_config where id = 1 and stripe_enabled;
  if _sk_name is null then return jsonb_build_object('error','platform_stripe_not_enabled'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
  if _sk is null then return jsonb_build_object('error','no_secret'); end if;
  _origin := regexp_replace(coalesce(nullif(p_return_origin,''), 'https://app.nucleoraisen.com'), '/+$', '');
  _body := 'mode=subscription&line_items[0][quantity]=1&line_items[0][price_data][currency]=usd'
    ||'&line_items[0][price_data][unit_amount]='||round(_amount*100)::bigint
    ||'&line_items[0][price_data][product_data][name]='||public._urlencode(_name)
    ||'&line_items[0][price_data][recurring][interval]=month&line_items[0][price_data][recurring][interval_count]=1'
    ||'&metadata[tenant_id]='||_tid::text||'&metadata[code]='||public._urlencode(p_code)
    ||'&subscription_data[metadata][tenant_id]='||_tid::text||'&subscription_data[metadata][code]='||public._urlencode(p_code)
    ||'&success_url='||public._urlencode(_origin||'/planes?checkout=success')
    ||'&cancel_url='||public._urlencode(_origin||'/planes');
  begin
    perform http_set_curlopt('CURLOPT_TIMEOUT_MS', '9000');
    select status, content into _st, _resp from http(('POST', 'https://api.stripe.com/v1/checkout/sessions',
      array[http_header('Authorization', 'Bearer '||_sk)], 'application/x-www-form-urlencoded', _body)::http_request);
  exception when others then return jsonb_build_object('error','stripe_unreachable','detail',sqlerrm); end;
  if _st = 200 then return jsonb_build_object('checkout_url', (_resp::jsonb)->>'url');
  else return jsonb_build_object('error','stripe_rejected','detail',coalesce((_resp::jsonb)->'error'->>'message','HTTP '||coalesce(_st,0)::text)); end if;
end $fn$;
revoke all on function public.platform_subscription_checkout(text, text) from public, anon;
grant execute on function public.platform_subscription_checkout(text, text) to authenticated;

commit;
