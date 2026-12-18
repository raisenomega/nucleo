-- ============================================================================
-- A2·1 · Ciclo de vida: el webhook de plataforma refleja el estado REAL de Stripe.
--   process_platform_subscription_event(p_tenant_id, p_sub): lo llama el Edge al
--   recibir customer.subscription.deleted/updated. Lee metadata.code de la sub
--   (plan o forense) y su status:
--     plan  · active/trialing      → status='active', grace_until=null
--           · past_due/unpaid/...   → status='paused', grace_until = now()+5 días
--                                     (coalesce: no reinicia una ventana ya abierta)
--           · canceled              → status='disabled'
--     forense · canceled/unpaid     → forense_addon_active=false
--             · active              → forense_addon_active=true
--   La UI (A2·2) compara grace_until contra now(): dentro de los 5 días = aviso con
--   cuenta regresiva + acceso; vencida o disabled = bloqueo duro. Sin cron.
--   DEFINER service_role-only (igual que process_platform_checkout). Fail-safe:
--   una sub sin code no es nuestra → no-op.
-- ============================================================================
begin;

-- Ventana de gracia de 5 días que se abre cuando el pago falla (status='paused').
alter table public.tenant_subscription add column if not exists grace_until timestamptz;

create or replace function public.process_platform_subscription_event(p_tenant_id uuid, p_sub jsonb)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _code text; _status text; _cpe timestamptz;
begin
  if p_tenant_id is null then raise exception 'tenant_id nulo en process_platform_subscription_event'; end if;
  _code := p_sub->'metadata'->>'code';
  if _code is null or _code = '' then return; end if;  -- sub sin code: no es de plataforma, ignorar
  _status := p_sub->>'status';
  _cpe := to_timestamp(nullif(p_sub->>'current_period_end','')::bigint);

  if _code in ('plan_starter','plan_pro','plan_enterprise') then
    if _status in ('active','trialing') then
      update public.tenant_subscription
         set status='active', grace_until=null,
             current_period_end=coalesce(_cpe, current_period_end), updated_at=now()
       where tenant_id=p_tenant_id;
    elsif _status in ('past_due','unpaid','incomplete') then
      update public.tenant_subscription
         set status='paused', grace_until=coalesce(grace_until, now() + interval '5 days'),
             current_period_end=coalesce(_cpe, current_period_end), updated_at=now()
       where tenant_id=p_tenant_id;
    elsif _status = 'canceled' then
      update public.tenant_subscription
         set status='disabled', grace_until=null, updated_at=now()
       where tenant_id=p_tenant_id;
    end if;
  elsif _code = 'forense' then
    if _status in ('canceled','unpaid') then
      update public.tenants set forense_addon_active=false where id=p_tenant_id;
    elsif _status = 'active' then
      update public.tenants set forense_addon_active=true where id=p_tenant_id;
    end if;
  end if;
end $fn$;

revoke all on function public.process_platform_subscription_event(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.process_platform_subscription_event(uuid, jsonb) to service_role;

commit;
