-- ============================================================================
-- B2·a · Cablear ENTREGA de pack_21 (los 21 agentes, $199) en process_platform_checkout.
--   Antes: pack_21 era no-op → cobro sin entrega. Ahora, al pagar pack_21:
--     · marca tenant_subscription.pack_code='pack_enterprise' (el marcador que el
--       cockpit "Mis Ingresos" YA mapea a el badge "PACK 21"; cero churn de UI/CHECK)
--     · otorga TODOS los agentes activos del catálogo en agent_entitlements
--       (on conflict → reactiva; ese es el gate real que leen las funciones de IA).
--   Si el tenant no tiene fila de suscripción aún, la crea (pack independiente del plan).
--   Preserva TODO lo demás de ..145 (plan + anti doble-cobro A2·3 + forense). email_*
--   sigue no-op (sus botones se deshabilitan en B2·b: no hay provisión de buzones).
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

  elsif _code = 'pack_21' then
    -- B2·a: entrega del pack de 21 agentes. Marcador 'pack_enterprise' (ya mapeado a "PACK 21" en el cockpit).
    update public.tenant_subscription set pack_code = 'pack_enterprise', updated_at = now()
      where tenant_id = p_tenant_id;
    if not found then
      insert into public.tenant_subscription (tenant_id, pack_code, status, updated_at)
      values (p_tenant_id, 'pack_enterprise', 'active', now());
    end if;
    insert into public.agent_entitlements (tenant_id, agent_code, active, activated_at)
      select p_tenant_id, code, true, now() from public.agents_catalog where active
    on conflict (tenant_id, agent_code) do update set active = true;

  else
    -- email_*: reconocidos, sin activación aún (botones deshabilitados en B2·b). No-op (NO fallar).
    null;
  end if;
end $fn$;

revoke all on function public.process_platform_checkout(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.process_platform_checkout(uuid, jsonb) to service_role;

commit;
