-- ============================================================================
-- CERT-STARTER #5 · Reconstrucción íntegra de process_platform_checkout.
--   La cadena de redefiniciones perdió ramas selladas: ..160 (FF-9b.1) recreó la
--   función "idéntica a ..140" y DEJÓ CAER el anti doble-cobro (..145), el
--   current_period_end (..149) y la entrega de pack_21 (..147). ..172 (FF-10c.1)
--   agregó recovery_id sobre esa base ya regresada. ..040 (F-4) sumó el flip de
--   trial PERO heredó la regresión y además perdió recovery_id. Resultado: la
--   función VIVA cobra sin: cancelar sub previa (doble-cobro), fijar fin de
--   período, entregar los 21 agentes de pack_21, ni marcar 'charged' el fee.
--   Esta migración es la UNIÓN exacta de TODAS las ramas selladas, sin perder nada:
--     · plan: price + _old_sub anti doble-cobro (..145) + _cpe period_end (..149)
--       + FLIP DE TRIAL (..040)
--     · forense (flag) · pack_21 (entrega 21 agentes, ..147)
--     · catch-up forense_months (..160) · recovery_id 'charged' (..172)
--   Firma (2 args) intacta. DEFINER service_role-only (la invoca el webhook).
--   search_path con vault,extensions (lo exige el http+Vault del anti doble-cobro).
-- ============================================================================
begin;

create or replace function public.process_platform_checkout(p_tenant_id uuid, p_session jsonb)
 returns void language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _code text; _cust text; _sub text; _price text; _old_sub text; _cpe timestamptz;
  _months text; _rec text; _sk_name text; _sk text; _st int; _resp text;
begin
  if p_tenant_id is null then raise exception 'tenant_id nulo en process_platform_checkout'; end if;
  _code := p_session->'metadata'->>'code';
  if _code is null or _code = '' then raise exception 'code ausente en metadata de la sesión'; end if;
  _cust := nullif(p_session->>'customer','');
  _sub  := nullif(p_session->>'subscription','');
  _cpe  := to_timestamp(nullif(p_session->>'current_period_end','')::bigint);  -- B1: inyectado por el webhook

  if _code in ('plan_starter','plan_pro','plan_enterprise') then
    select stripe_price_id into _price from public.platform_plans where plan_base = _code and active;
    select stripe_subscription_id into _old_sub from public.tenant_subscription where tenant_id = p_tenant_id;

    insert into public.tenant_subscription
      (tenant_id, plan_base, status, stripe_customer_id, stripe_subscription_id, stripe_price_id, current_period_end, updated_at)
    values (p_tenant_id, _code, 'active', _cust, _sub, _price, _cpe, now())
    on conflict (tenant_id) do update set
      plan_base              = excluded.plan_base,
      status                 = 'active',
      stripe_customer_id     = coalesce(excluded.stripe_customer_id, tenant_subscription.stripe_customer_id),
      stripe_subscription_id = coalesce(excluded.stripe_subscription_id, tenant_subscription.stripe_subscription_id),
      stripe_price_id        = excluded.stripe_price_id,
      current_period_end     = coalesce(excluded.current_period_end, tenant_subscription.current_period_end),
      updated_at             = now();

    -- F-4: el pago termina el trial → se levanta el bloqueo duro de BillingGate. Solo si era trial.
    update public.tenants set status = 'active', expires_at = null
      where id = p_tenant_id and status = 'trial';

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
    -- B2·a: entrega del pack de 21 agentes. Marcador 'pack_enterprise' (mapeado a "PACK 21" en el cockpit).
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
    -- email_* / forense_catchup / forense_fee: reconocidos, sin activación de flag aquí. No-op (NO fallar).
    null;
  end if;

  -- Catch-up (regla dura §1-bis): desbloquea los meses anteriores realmente pagados.
  -- Independiente del code: aplica al mixto (code='forense') y al puro (code='forense_catchup').
  _months := p_session->'metadata'->>'forense_months';
  if _months is not null and _months <> '' then
    perform public.process_optimizer_month_unlock(p_tenant_id, string_to_array(_months, ','));
  end if;

  -- FF-10c: fee de recuperacion pagado -> marcar la fila 'charged' (idempotente por status).
  _rec := p_session->'metadata'->>'recovery_id';
  if _rec is not null and _rec <> '' then
    update public.optimizer_recovery
      set status = 'charged', stripe_session_id = nullif(p_session->>'id',''), charged_at = now(), updated_at = now()
      where id = _rec::uuid and tenant_id = p_tenant_id and status = 'confirmed';
  end if;
end $fn$;

revoke all on function public.process_platform_checkout(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.process_platform_checkout(uuid, jsonb) to service_role;

commit;
