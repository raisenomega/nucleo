-- R4 · Recurrente/suscripción al mismo modelo (ver docs-nucleo/AUDIT-FLUJO-VENTA.md). Las 10 suscripciones
-- Stripe cobraban ciclos pero process_recurring_payment NO creaba income → revenue recurrente INVISIBLE en
-- el ledger y sin atribuir. R4: al cobrar un ciclo, crea un income ATRIBUIDO (customer_id + client_reference)
-- → visible, por cliente, y reconocido UNA vez según la base (el _gl_post_income basis-aware de R3b lo postea).
-- Idempotente: si el pago Stripe ya existía (webhook duplicado), no re-procesa.

create or replace function public.process_recurring_payment(p_tenant_id uuid, p_invoice jsonb)
returns void language plpgsql security definer set search_path = public as $function$
declare _sub text := coalesce(nullif(p_invoice->>'subscription',''),nullif(p_invoice->'parent'->'subscription_details'->>'subscription',''),nullif(p_invoice->'lines'->'data'->0->'parent'->'subscription_item_details'->>'subscription','')); _intent text := coalesce(nullif(p_invoice->>'payment_intent',''), p_invoice->>'id');
  _amount numeric := coalesce((p_invoice->>'amount_paid')::numeric,0)/100.0; _oid uuid; _pay_id uuid;
  _cust uuid; _cname text; _onum text; _cat uuid; _pm uuid;
begin
  if _sub is null then return; end if;
  select order_id into _oid from public.stripe_subscriptions where stripe_subscription_id=_sub and tenant_id=p_tenant_id;
  insert into public.stripe_payments(tenant_id, stripe_payment_intent_id, landing_order_id, amount, currency, status, payment_method_type, metadata)
    values(p_tenant_id, _intent, _oid, _amount, coalesce(p_invoice->>'currency','usd'),'succeeded','card',
      jsonb_build_object('subscription',_sub,'invoice',p_invoice->>'id'))
  on conflict (stripe_payment_intent_id) do nothing
  returning id into _pay_id;
  if _pay_id is null then return; end if;  -- webhook duplicado: ya procesado
  update public.tenant_landing_orders set cycles_paid=coalesce(cycles_paid,0)+1, last_cycle_paid_at=now() where id=_oid;

  -- R4: income atribuido del cobro recurrente (visible + por cliente + basis-aware vía _gl_post_income).
  if coalesce(_amount,0) > 0 and _oid is not null then
    select customer_id, customer_name, order_number into _cust, _cname, _onum from public.tenant_landing_orders where id=_oid;
    select id into _pm from public.categories where tenant_id=p_tenant_id and kind='payment_method' and label='Tarjeta' limit 1;
    if _pm is null then insert into public.categories(tenant_id,kind,label,sort) values(p_tenant_id,'payment_method','Tarjeta',91) returning id into _pm; end if;
    select id into _cat from public.categories where tenant_id=p_tenant_id and kind='income' and label='Suscripción' limit 1;
    if _cat is null then insert into public.categories(tenant_id,kind,label,sort) values(p_tenant_id,'income','Suscripción',92) returning id into _cat; end if;
    insert into public.income(tenant_id, category_id, payment_method_id, amount, income_date, customer_id, client_reference, order_number, notes, created_by)
      values(p_tenant_id, _cat, _pm, _amount, current_date, _cust, nullif(trim(coalesce(_cname,'')),''), _onum,
             'Suscripción '||coalesce(_onum,''), auth.uid());
  end if;

  if coalesce(p_invoice->>'billing_reason','') <> 'subscription_create' then
    insert into public.notifications(tenant_id,user_id,kind,title,body,entity_type,entity_id)
      select p_tenant_id, ur.user_id,'payment_received','Cobro recurrente',
        '$'||to_char(_amount,'FM999999990.00')||' cobrado (suscripción)','order',_oid
      from public.user_roles ur where ur.tenant_id=p_tenant_id and ur.role in ('ceo','coo','superadmin');
  end if;
end $function$;
