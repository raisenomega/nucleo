-- ============================================================================
-- A2·3 · Anti doble-cobro en upgrade de plan. process_platform_checkout, al
--   activar un plan, sobrescribía stripe_subscription_id con la sub nueva SIN
--   cancelar la vieja → el tenant quedaba con 2 suscripciones Stripe cobrando.
--   Ahora captura la sub de plan previa ANTES del upsert y la cancela en Stripe
--   (DELETE inmediato; precio plano, sin prorrateo). BEST-EFFORT: si Stripe no
--   responde o rechaza, NO hace raise (el webhook no debe reintentar para siempre
--   ni revertir la activación ya hecha) → deja fila en audit_log para limpieza.
--   Reusa el patrón http+Vault del checkout (platform_stripe_config → secreto).
--   Solo rama de plan; forense/packs intactos. Resto idéntico a ..140.
-- ============================================================================
begin;

create or replace function public.process_platform_checkout(p_tenant_id uuid, p_session jsonb)
 returns void language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _code text; _cust text; _sub text; _price text; _old_sub text;
  _sk_name text; _sk text; _st int; _resp text;
begin
  if p_tenant_id is null then raise exception 'tenant_id nulo en process_platform_checkout'; end if;
  _code := p_session->'metadata'->>'code';
  if _code is null or _code = '' then raise exception 'code ausente en metadata de la sesión'; end if;
  _cust := nullif(p_session->>'customer','');
  _sub  := nullif(p_session->>'subscription','');

  if _code in ('plan_starter','plan_pro','plan_enterprise') then
    select stripe_price_id into _price from public.platform_plans where plan_base = _code and active;

    -- A2·3: capturar la sub de plan PREVIA antes de sobrescribirla
    select stripe_subscription_id into _old_sub from public.tenant_subscription where tenant_id = p_tenant_id;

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

    -- A2·3: anti doble-cobro — cancelar la sub de plan vieja en Stripe (best-effort, NUNCA raise)
    if _old_sub is not null and _sub is not null and _old_sub <> _sub then
      begin
        select stripe_secret_vault_name into _sk_name from public.platform_stripe_config where id = 1 and stripe_enabled;
        select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
        if _sk is not null then
          perform http_set_curlopt('CURLOPT_TIMEOUT_MS', '9000');
          select status, content into _st, _resp from http(('DELETE',
            'https://api.stripe.com/v1/subscriptions/'||_old_sub,
            array[http_header('Authorization', 'Bearer '||_sk)],
            'application/x-www-form-urlencoded', '')::http_request);
          if _st is distinct from 200 then
            insert into public.audit_log(tenant_id, action, entity_type, entity_id, risk_level)
              values(p_tenant_id, 'stripe_old_sub_cancel_failed', 'tenant_subscription', p_tenant_id, 'high');
          end if;
        end if;
      exception when others then
        insert into public.audit_log(tenant_id, action, entity_type, entity_id, risk_level)
          values(p_tenant_id, 'stripe_old_sub_cancel_error', 'tenant_subscription', p_tenant_id, 'high');
      end;
    end if;
  elsif _code = 'forense' then
    update public.tenants set forense_addon_active = true where id = p_tenant_id;
  else
    -- pack_21 / email_*: reconocidos, sin activación aún. No-op intencional (NO fallar).
    null;
  end if;
end $fn$;

revoke all on function public.process_platform_checkout(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.process_platform_checkout(uuid, jsonb) to service_role;

commit;
