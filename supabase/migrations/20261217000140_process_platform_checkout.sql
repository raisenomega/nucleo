-- ============================================================================
-- R5.3 · process_platform_checkout(p_tenant_id, p_session): la activación del
--   pago plataforma→tenant. La llama el Edge platform-stripe-webhook (service_role)
--   al recibir checkout.session.completed. Lee metadata.code de la sesión:
--     · plan_starter/pro/enterprise → upsert tenant_subscription.plan_base='active'
--       + stripe_customer/subscription/price (current_period_end lo llenará el ciclo
--       de vida en una rodaja futura; es nullable).
--     · forense → tenants.forense_addon_active = true (add-on "por compra").
--     · pack_21 / email_* → reconocidos pero SIN activar (no-op intencional; el pago
--       queda en stripe_webhook_events.payload). NO fallar: si fallara, Stripe
--       reintentaría para siempre. Su activación es follow-up (agent_entitlements /
--       destino de email aún no existe).
--   DEFINER (bypassa RLS como admin_set_subscription), solo service_role la ejecuta.
--   fail-closed: tenant/code ausente → excepción → el webhook responde 500 → reintento.
-- ============================================================================
begin;

create or replace function public.process_platform_checkout(p_tenant_id uuid, p_session jsonb)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _code text; _cust text; _sub text; _price text;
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
    -- pack_21 / email_*: reconocidos, sin activación aún. No-op intencional (NO fallar).
    null;
  end if;
end $fn$;

revoke all on function public.process_platform_checkout(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.process_platform_checkout(uuid, jsonb) to service_role;

commit;
