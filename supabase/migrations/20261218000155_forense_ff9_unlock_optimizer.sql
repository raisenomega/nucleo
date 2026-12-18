-- ============================================================================
-- D2 · FF-9: al PAGAR el add-on Forense, desbloquear el optimizer IGUALA del mes.
--   Hoy el webhook ya pone tenants.forense_addon_active=true (checkout + ciclo de vida ..142),
--   pero NADIE escribe optimizer_entitlements.status='unlocked' → el paquete mensual quedaba
--   bloqueado pese al pago. Los lectores (get_optimizer_months/package, ..242) ya honran
--   'unlocked' → esta pieza es SOLO del lado escritura, sin tocar los lectores ni el enorme
--   process_platform_checkout:
--     · helper _forense_unlock_current_month(tenant): upsert del mes corriente a 'unlocked'.
--     · trigger en tenants.forense_addon_active (false→true): cubre la COMPRA (el checkout
--       pone el flag) y la reactivación — sin recrear process_platform_checkout.
--     · process_platform_subscription_event (..142): en forense activo llama al helper →
--       cubre las RENOVACIONES (customer.subscription.updated mensual).
--   Desbloqueo POR MES (IGUALA): solo el mes corriente; los meses no pagados siguen locked.
--   is_platform_subsidized (regalo interno) sigue intacto y ortogonal.
-- ============================================================================
begin;

-- Upsert del entitlement del mes corriente. DEFINER service_role-only (lo invocan trigger/webhook).
create or replace function public._forense_unlock_current_month(p_tenant uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.optimizer_entitlements (tenant_id, period_month, status, source, unlocked_at)
  values (p_tenant, date_trunc('month', current_date)::date, 'unlocked', 'stripe_forense', now())
  on conflict (tenant_id, period_month) do update
    set status='unlocked', source='stripe_forense', unlocked_at=now();
end $fn$;
revoke all on function public._forense_unlock_current_month(uuid) from public, anon, authenticated;
grant execute on function public._forense_unlock_current_month(uuid) to service_role;

-- Trigger: cuando forense_addon_active pasa a true (compra/reactivación) desbloquea el mes corriente.
create or replace function public._forense_unlock_on_activate()
 returns trigger language plpgsql security definer set search_path to 'public'
as $fn$
begin
  if new.forense_addon_active and not coalesce(old.forense_addon_active, false) then
    perform public._forense_unlock_current_month(new.id);
  end if;
  return new;
end $fn$;
drop trigger if exists trg_forense_unlock_on_activate on public.tenants;
create trigger trg_forense_unlock_on_activate
  after update of forense_addon_active on public.tenants
  for each row execute function public._forense_unlock_on_activate();

-- Ciclo de vida (..142): en forense activo, además de prender el flag, desbloquear el mes
-- corriente (cubre renovaciones donde el flag ya estaba en true). Resto IDÉNTICO a ..142.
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
      perform public._forense_unlock_current_month(p_tenant_id);  -- FF-9: desbloquea el mes (renovaciones)
    end if;
  end if;
end $fn$;

revoke all on function public.process_platform_subscription_event(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.process_platform_subscription_event(uuid, jsonb) to service_role;

commit;
