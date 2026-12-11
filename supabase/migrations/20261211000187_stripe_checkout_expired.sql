-- STRIPE-GLOBAL R3 — Higiene de checkouts abandonados (plataforma, tenant-agnóstico).
-- SSOT: docs-nucleo/STRIPE-GLOBAL-NUCLEO.md (R3). El dueño aplica.
--
-- DEFECTO: una orden 'stripe' nace 'pending'/'unpaid'; si el cliente abandona el Checkout, Stripe no
-- emite checkout.session.completed y NÚCLEO nunca la cierra -> queda 'pending' para siempre y parece un
-- pago atascado. Afecta a TODOS los tenants (el canario Zafacones ya tiene ~12). Los métodos manuales
-- (ath_movil_manual, cash_on_delivery) tambien nacen 'pending'/'unpaid' pero NO deben expirarse (esperan
-- confirmacion manual) -> el barrido filtra SOLO payment_method_key='stripe'.
--
-- FIX (slice vertical BD + Edge + UI):
--   (a) nuevo estado terminal 'expired' en el CHECK de status (no 'paid', no 'canceled' por usuario).
--   (b) process_checkout_expired(p_tenant_id,p_session): el webhook la llama en checkout.session.expired;
--       marca 'expired' la orden stripe/unpaid/no-terminal resuelta por metadata.order_id. Idempotente.
--   (c) _expire_stale_stripe_orders(): barrido para el backlog historico y como red (cron diario) — solo
--       stripe, unpaid, status pending/awaiting_payment, >48h, sin pago succeeded. Cubre todo tenant.
--   (d) cron diario 07:00 UTC + un barrido inmediato al aplicar (limpia el pile actual).
-- El Edge stripe-webhook enruta el evento nuevo (deploy aparte); el dueño suscribe checkout.session.expired.

-- (a) estado terminal 'expired'
alter table public.tenant_landing_orders drop constraint if exists tenant_landing_orders_status_check;
alter table public.tenant_landing_orders add constraint tenant_landing_orders_status_check
  check (status = any (array['pending','awaiting_payment','awaiting_confirmation','paid','processing','shipped','delivered','canceled','refunded','expired']));

-- (b) handler del evento checkout.session.expired
create or replace function public.process_checkout_expired(p_tenant_id uuid, p_session jsonb)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _oid uuid := nullif(p_session->'metadata'->>'order_id','')::uuid;
begin
  if _oid is null then return; end if;
  update public.tenant_landing_orders
     set status='expired', updated_at=now()
   where id=_oid and tenant_id=p_tenant_id
     and payment_method_key='stripe'
     and payment_status='unpaid'
     and status in ('pending','awaiting_payment')
     and not exists (select 1 from public.stripe_payments sp where sp.landing_order_id=_oid and sp.status='succeeded');
end $fn$;
revoke execute on function public.process_checkout_expired(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.process_checkout_expired(uuid,jsonb) to service_role;

-- (c) barrido del backlog / red de seguridad (todos los tenants)
create or replace function public._expire_stale_stripe_orders()
 returns integer language plpgsql security definer set search_path to 'public'
as $fn$
declare _n integer;
begin
  update public.tenant_landing_orders
     set status='expired', updated_at=now()
   where payment_method_key='stripe'
     and payment_status='unpaid'
     and status in ('pending','awaiting_payment')
     and created_at < now() - interval '48 hours'
     and not exists (select 1 from public.stripe_payments sp where sp.landing_order_id=tenant_landing_orders.id and sp.status='succeeded');
  get diagnostics _n = row_count;
  return _n;
end $fn$;
revoke execute on function public._expire_stale_stripe_orders() from public, anon, authenticated;
grant execute on function public._expire_stale_stripe_orders() to service_role;

-- (d) cron diario + barrido inmediato del backlog actual
do $$ begin
  if exists (select 1 from pg_extension where extname='pg_cron')
     and exists (select 1 from cron.job where jobname='stripe-expire-stale') then
    perform cron.unschedule('stripe-expire-stale');
  end if;
end $$;
select cron.schedule('stripe-expire-stale', '0 7 * * *', $$select public._expire_stale_stripe_orders()$$);
select public._expire_stale_stripe_orders() as backlog_expirado;
