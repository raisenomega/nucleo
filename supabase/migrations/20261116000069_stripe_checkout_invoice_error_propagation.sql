-- 🟡 Fix: process_checkout_completed (rama FACTURA) dejaba de tragar el error de record_invoice_payment.
--
-- Antes: `begin perform record_invoice_payment(...); exception when others then null; end;`
-- Si marcar la factura fallaba, el error se descartaba en silencio y la función SEGUÍA: insertaba
-- stripe_payments(payment_intent) + notificaba "Pago recibido". Doble daño:
--   1) Falso positivo: el dueño veía "Pago recibido" con la factura sin saldar.
--   2) La fila en stripe_payments activaba el candado de idempotencia del tope de la función, así que el
--      reintento de Stripe hacía `return` temprano → la factura NO se saldaba NUNCA.
--
-- Ahora: el perform va sin envoltorio. Si record_invoice_payment lanza, aborta TODA la función →
-- rollback completo (no se inserta stripe_payments, no se notifica) → la RPC devuelve error →
-- el webhook responde 500 → Stripe REINTENTA y el reintento reprocesa limpio. Coherente con el
-- contrato SIDE-5 del webhook (un fallo del camino del dinero debe devolver 500, nunca 200).
-- Los `exception when others then null` de los EMAILS (efectos secundarios) se conservan a propósito:
-- un email que falla no debe tumbar el cobro.

CREATE OR REPLACE FUNCTION public.process_checkout_completed(p_tenant_id uuid, p_session jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare _iid uuid := nullif(p_session->'metadata'->>'invoice_id','')::uuid;
  _oid uuid := nullif(p_session->'metadata'->>'order_id','')::uuid;
  _amount numeric := coalesce((p_session->>'amount_total')::numeric,0)/100.0;
  _intent text := coalesce(p_session->>'payment_intent', p_session->>'id'); _ceo uuid;
begin
  if exists (select 1 from public.stripe_payments where stripe_payment_intent_id=_intent) then return; end if;
  select user_id into _ceo from public.user_roles where tenant_id=p_tenant_id and role in ('ceo','coo','superadmin') order by role limit 1;
  if _iid is not null then
    perform set_config('request.jwt.claims', jsonb_build_object('sub',_ceo::text,'tenant_id',p_tenant_id::text,'user_role','ceo','role','authenticated')::text, true);
    -- SIN envoltorio: un fallo aquí aborta la función, hace rollback y fuerza el reintento de Stripe.
    perform public.record_invoice_payment(jsonb_build_object('invoice_id',_iid,'amount',_amount));
    perform set_config('request.jwt.claims','',true);
  elsif _oid is not null then
    update public.tenant_landing_orders set payment_status='paid', status='paid', paid_at=now(),
      stripe_checkout_session_id=p_session->>'id', stripe_payment_intent_id=_intent where id=_oid and tenant_id=p_tenant_id;
    perform public._notify_order_created(_oid);
    begin perform public._send_order_confirmation_email(_oid); exception when others then null; end;
  end if;
  insert into public.stripe_payments(tenant_id, stripe_payment_intent_id, invoice_id, landing_order_id, amount, currency, status, payment_method_type, metadata)
    values(p_tenant_id, _intent, _iid, _oid, _amount, coalesce(p_session->>'currency','usd'), 'succeeded', 'card', p_session->'metadata')
  on conflict (stripe_payment_intent_id) do nothing;
  insert into public.notifications(tenant_id, user_id, kind, title, body, entity_type, entity_id)
    select p_tenant_id, ur.user_id, 'payment_received', 'Pago recibido (Stripe)',
      '$'||to_char(_amount,'FM999999990.00')||' cobrado con tarjeta', 'invoice', _iid
    from public.user_roles ur where ur.tenant_id=p_tenant_id and ur.role in ('ceo','coo','superadmin');
end $function$;
