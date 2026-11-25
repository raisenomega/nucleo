-- 🔴 BUG DE MONEY-PATH (GO-BLOCKER suscripciones, hallado en test real 2026-11-25, orden #262):
-- El ingreso de suscripción (primer ciclo Y recurrentes) NO se posteaba por un RACE de orden de eventos del
-- webhook. `process_recurring_payment` (handler de invoice.payment_succeeded) resolvía la orden `_oid` SOLO
-- desde `stripe_subscriptions.order_id`, columna que se liga en `customer.subscription.created`. Stripe NO
-- garantiza el orden de entrega: si `invoice.payment_succeeded` llega/procesa ANTES de que la liga esté lista,
-- `_oid` queda NULL → el pago se inserta con `landing_order_id=NULL` (huérfano), `cycles_paid` no incrementa
-- (update where id=null = no-op) y el income se salta (gated por `_oid is not null`) → **el cobro ocurre en
-- Stripe pero el P&L nunca lo registra.** Evidencia #262: stripe_payment con order=null, income=null, cycles=0,
-- aunque el invoice.payment_succeeded se procesó sin error.
--
-- Fix: resolver `_oid` PRIMERO desde `parent.subscription_details.metadata.order_id` del PROPIO invoice —
-- siempre presente (lo seteamos en subscription_data[metadata][order_id] al crear el checkout), sin race con
-- stripe_subscriptions. Fallback a la tabla por si acaso. Preserva el fix de created_by (migr 79:
-- coalesce(auth.uid(), _actor)=CEO). Resto idéntico. Verificado objeto-vivo que el invoice trae esa metadata.

create or replace function public.process_recurring_payment(p_tenant_id uuid, p_invoice jsonb)
 returns void language plpgsql security definer set search_path to 'public'
as $function$
declare _sub text := coalesce(nullif(p_invoice->>'subscription',''),nullif(p_invoice->'parent'->'subscription_details'->>'subscription',''),nullif(p_invoice->'lines'->'data'->0->'parent'->'subscription_item_details'->>'subscription','')); _intent text := coalesce(nullif(p_invoice->>'payment_intent',''), p_invoice->>'id');
  _amount numeric := coalesce((p_invoice->>'amount_paid')::numeric,0)/100.0; _oid uuid; _pay_id uuid;
  _cust uuid; _cname text; _onum text; _cat uuid; _pm uuid; _actor uuid;
begin
  if _sub is null then return; end if;
  -- _oid robusto: la metadata de la suscripción viaja EN el invoice (sin race con stripe_subscriptions, que
  -- se liga en customer.subscription.created). Fallback a la tabla.
  _oid := nullif(p_invoice->'parent'->'subscription_details'->'metadata'->>'order_id','')::uuid;
  if _oid is null then
    select order_id into _oid from public.stripe_subscriptions where stripe_subscription_id=_sub and tenant_id=p_tenant_id;
  end if;
  insert into public.stripe_payments(tenant_id, stripe_payment_intent_id, landing_order_id, amount, currency, status, payment_method_type, metadata)
    values(p_tenant_id, _intent, _oid, _amount, coalesce(p_invoice->>'currency','usd'),'succeeded','card',
      jsonb_build_object('subscription',_sub,'invoice',p_invoice->>'id'))
  on conflict (stripe_payment_intent_id) do nothing
  returning id into _pay_id;
  if _pay_id is null then return; end if;
  update public.tenant_landing_orders set cycles_paid=coalesce(cycles_paid,0)+1, last_cycle_paid_at=now() where id=_oid;
  if coalesce(_amount,0) > 0 and _oid is not null then
    select customer_id, customer_name, order_number into _cust, _cname, _onum from public.tenant_landing_orders where id=_oid;
    select user_id into _actor from public.user_roles
      where tenant_id=p_tenant_id and role in ('ceo','superadmin','coo')
      order by array_position(array['ceo','superadmin','coo']::text[], role::text) limit 1;
    select id into _pm from public.categories where tenant_id=p_tenant_id and kind='payment_method' and label='Tarjeta' limit 1;
    if _pm is null then insert into public.categories(tenant_id,kind,label,sort) values(p_tenant_id,'payment_method','Tarjeta',91) returning id into _pm; end if;
    select id into _cat from public.categories where tenant_id=p_tenant_id and kind='income' and label='Suscripción' limit 1;
    if _cat is null then insert into public.categories(tenant_id,kind,label,sort) values(p_tenant_id,'income','Suscripción',92) returning id into _cat; end if;
    insert into public.income(tenant_id, category_id, payment_method_id, amount, income_date, customer_id, client_reference, order_number, notes, created_by)
      values(p_tenant_id, _cat, _pm, _amount, current_date, _cust, nullif(trim(coalesce(_cname,'')),''), _onum,
             'Suscripción '||coalesce(_onum,''), coalesce(auth.uid(), _actor));
  end if;
  if coalesce(p_invoice->>'billing_reason','') <> 'subscription_create' then
    insert into public.notifications(tenant_id,user_id,kind,title,body,entity_type,entity_id)
      select p_tenant_id, ur.user_id,'payment_received','Cobro recurrente',
        '$'||to_char(_amount,'FM999999990.00')||' cobrado (suscripción)','order',_oid
      from public.user_roles ur where ur.tenant_id=p_tenant_id and ur.role in ('ceo','coo','superadmin');
  end if;
end $function$;
