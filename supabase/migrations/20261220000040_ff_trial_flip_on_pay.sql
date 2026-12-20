-- F-4 · al PAGAR un plan, el trial se convierte en cuenta activa: flip tenants.status 'trial'→'active' y
-- limpia expires_at. Sin esto, el bloqueo duro de BillingGate (trial vencido) seguiría activo tras pagar
-- (process_platform_checkout hoy solo hace upsert de tenant_subscription, no toca tenants.status).
-- IDÉNTICA a la viva (migr ..160) salvo el UPDATE de tenants en la rama de plan. Resto INTACTO
-- (catch-up forense_months y las otras ramas no cambian). DEFINER service_role-only (la invoca el webhook).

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
    -- F-4: el pago termina el trial → se levanta el bloqueo duro de BillingGate. Solo si era trial.
    update public.tenants set status = 'active', expires_at = null
      where id = p_tenant_id and status = 'trial';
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
