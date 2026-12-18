-- ============================================================================
-- A1 · FIX open redirect en platform_subscription_checkout. Antes usaba
--   p_return_origin (input del cliente) tal cual para success_url/cancel_url →
--   un CEO de cualquier tenant podía obtener un checkout_url real de la cuenta
--   Stripe de NÚCLEO que redirige post-pago a un dominio arbitrario (phishing
--   con pago real). Ahora el host se VALIDA server-side: se acepta p_return_origin
--   solo si su host es el primary_domain del tenant, está en sus allowed_origins,
--   o es un dominio de plataforma (*.nucleoraisen.com / nucleoraisen.com); si no,
--   cae a un dominio fijo seguro. Mismo criterio server-side que el checkout BYOK
--   (migr ..170 resuelve primary_domain desde tenants). Resto idéntico a ..131
--   (managed_payments[enabled]=false, precio plano).
-- ============================================================================
begin;

create or replace function public.platform_subscription_checkout(p_code text, p_return_origin text)
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _tid uuid := public.current_tenant(); _amount numeric; _name text;
  _sk_name text; _sk text; _st int; _resp text; _body text; _origin text;
  _host text; _pd text; _ao jsonb; _ok boolean := false;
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

  -- Resolución SEGURA del origin de retorno: nunca el param crudo. Extrae el host,
  -- lo acepta solo si pertenece al tenant o a plataforma; si no, dominio fijo.
  _host := lower(split_part(regexp_replace(coalesce(p_return_origin,''), '^https?://', ''), '/', 1));
  select primary_domain, allowed_origins into _pd, _ao from public.tenants where id = _tid;
  if _host <> '' and (
       _host = lower(coalesce(_pd,''))
    or _host = 'nucleoraisen.com' or _host like '%.nucleoraisen.com'
    or (_ao is not null and _ao ? _host)
  ) then _ok := true; end if;
  _origin := case when _ok then 'https://'||_host else 'https://app.nucleoraisen.com' end;

  _body := 'mode=subscription&managed_payments[enabled]=false'
    ||'&line_items[0][quantity]=1&line_items[0][price_data][currency]=usd'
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
