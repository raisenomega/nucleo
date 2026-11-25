-- 🔴 BUG DE MONEY-PATH (GO-BLOCKER para suscripciones, hallado en auditoría pre-LIVE 2026-11-25):
-- `process_recurring_payment` (handler de invoice.payment_succeeded; postea el ingreso de suscripción del
-- PRIMER ciclo y de los recurrentes — el checkout de suscripción NO pasa por confirm_landing_order) insertaba
-- en `income` con `created_by = auth.uid()`. Esa fn corre en el contexto del WEBHOOK (service_role, sin usuario
-- autenticado) → auth.uid() = NULL → viola el NOT NULL de income.created_by → la fn aborta → el webhook queda
-- en error y el ingreso recurrente NUNCA se postea. Evidencia objeto-vivo: 1 evento invoice.payment_succeeded
-- sin procesar con "null value in column created_by of relation income". En TEST solo 1 lo golpeó (los demás
-- eran monto 0 / sin orden / duplicados que saltan el insert); en LIVE fallaría CADA renovación real.
--
-- Fix: resolver el actor = CEO del tenant (mismo criterio que confirm_landing_order para el ingreso de venta
-- web por tarjeta) y usar coalesce(auth.uid(), _actor) → funciona en el webhook (actor=CEO) y si algún día se
-- llamara con usuario autenticado (auth.uid()). Resto de la fn idéntico. Cubre también el ingreso de la
-- reversión de oferta (se cobra vía invoice → invoice.payment_succeeded → esta misma fn).

create or replace function public.process_recurring_payment(p_tenant_id uuid, p_invoice jsonb)
 returns void language plpgsql security definer set search_path to 'public'
as $function$
declare _sub text := coalesce(nullif(p_invoice->>'subscription',''),nullif(p_invoice->'parent'->'subscription_details'->>'subscription',''),nullif(p_invoice->'lines'->'data'->0->'parent'->'subscription_item_details'->>'subscription','')); _intent text := coalesce(nullif(p_invoice->>'payment_intent',''), p_invoice->>'id');
  _amount numeric := coalesce((p_invoice->>'amount_paid')::numeric,0)/100.0; _oid uuid; _pay_id uuid;
  _cust uuid; _cname text; _onum text; _cat uuid; _pm uuid; _actor uuid;
begin
  if _sub is null then return; end if;
  select order_id into _oid from public.stripe_subscriptions where stripe_subscription_id=_sub and tenant_id=p_tenant_id;
  insert into public.stripe_payments(tenant_id, stripe_payment_intent_id, landing_order_id, amount, currency, status, payment_method_type, metadata)
    values(p_tenant_id, _intent, _oid, _amount, coalesce(p_invoice->>'currency','usd'),'succeeded','card',
      jsonb_build_object('subscription',_sub,'invoice',p_invoice->>'id'))
  on conflict (stripe_payment_intent_id) do nothing
  returning id into _pay_id;
  if _pay_id is null then return; end if;
  update public.tenant_landing_orders set cycles_paid=coalesce(cycles_paid,0)+1, last_cycle_paid_at=now() where id=_oid;
  if coalesce(_amount,0) > 0 and _oid is not null then
    select customer_id, customer_name, order_number into _cust, _cname, _onum from public.tenant_landing_orders where id=_oid;
    -- actor para created_by: CEO del tenant (el webhook no trae auth.uid()). Mismo criterio que la venta web por tarjeta.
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
