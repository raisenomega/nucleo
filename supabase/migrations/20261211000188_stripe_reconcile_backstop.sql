-- STRIPE-GLOBAL R4 — Backstop de reconciliacion (plataforma, tenant-agnostico).
-- SSOT: docs-nucleo/STRIPE-GLOBAL-NUCLEO.md (R4). El dueno aplica.
--
-- DEFECTO: un stripe_webhook_events que llega pero falla al procesar (processed=false) se queda
-- atascado para siempre, sin reintento ni alerta. Evidencia viva: 1 invoice.payment_succeeded del
-- 2026-11-18 (bug income.created_by, ya corregido en migr 79/81) sigue processed=false -> ese ingreso
-- recurrente nunca se posteo en los libros. Afecta a cualquier tenant.
--
-- ALCANCE (honesto): cubre el caso "el webhook LLEGO pero fallo" (reprocesa) y alerta si queda atascado.
-- El caso "el webhook NUNCA llego" lo cubre en gran parte el reintento de 3 dias de Stripe + R2
-- (verify_jwt anclado). La reconciliacion ACTIVA contra la API de Stripe (pull) seria un R4b futuro.
--
-- FIX: _stripe_reprocess_failed(p_max) reencamina cada evento fallido a su process_* (calcando el
-- enrutado del Edge), marca processed=true al exito, y si vuelve a fallar deja processing_error y
-- NOTIFICA a los super-admins del tenant (fail-safe + visibilidad). Cron horario + run inmediato que
-- limpia el residuo del 11-18.

create or replace function public._stripe_reprocess_failed(p_max integer default 50)
 returns integer language plpgsql security definer set search_path to 'public'
as $fn$
declare r record; obj jsonb; _ok integer := 0;
begin
  for r in select id, tenant_id, event_type, payload from public.stripe_webhook_events
           where not processed order by received_at asc limit p_max loop
    obj := r.payload->'data'->'object';
    begin
      if r.event_type = 'checkout.session.completed' then
        if obj->>'mode' = 'subscription' then perform public.process_subscription_checkout(r.tenant_id, obj);
        else perform public.process_checkout_completed(r.tenant_id, obj); end if;
      elsif r.event_type = 'checkout.session.expired' then perform public.process_checkout_expired(r.tenant_id, obj);
      elsif r.event_type = 'charge.refunded' then perform public.process_refund(r.tenant_id, obj);
      elsif r.event_type like 'customer.subscription.%' then perform public.process_subscription_event(r.tenant_id, obj);
      elsif r.event_type = 'invoice.payment_succeeded' then perform public.process_recurring_payment(r.tenant_id, obj);
      elsif r.event_type = 'invoice.payment_failed' then perform public.process_failed_recurring_payment(r.tenant_id, obj);
      end if;
      update public.stripe_webhook_events set processed = true, processed_at = now(), processing_error = null where id = r.id;
      _ok := _ok + 1;
    exception when others then
      update public.stripe_webhook_events set processing_error = 'reprocess: ' || sqlerrm where id = r.id;
      insert into public.notifications(tenant_id, user_id, kind, title, body, entity_type, entity_id)
        select r.tenant_id, ur.user_id, 'payment_reconcile_failed', 'Pago sin conciliar (Stripe)',
          'Un evento de Stripe (' || r.event_type || ') no se pudo procesar tras reintento. Revisar en el panel de pagos.',
          'stripe_webhook', null
        from public.user_roles ur where ur.tenant_id = r.tenant_id and ur.role in ('ceo','coo','superadmin');
    end;
  end loop;
  return _ok;
end $fn$;
revoke execute on function public._stripe_reprocess_failed(integer) from public, anon, authenticated;
grant execute on function public._stripe_reprocess_failed(integer) to service_role;

-- cron horario + reproceso inmediato del backlog (limpia el residuo del 11-18)
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'stripe-reconcile-backstop') then
    perform cron.unschedule('stripe-reconcile-backstop');
  end if;
end $$;
select cron.schedule('stripe-reconcile-backstop', '15 * * * *', $$select public._stripe_reprocess_failed(50)$$);
select public._stripe_reprocess_failed(50) as reprocesados;
