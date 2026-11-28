-- G14 / FORTRESS re-scan (integridad-de-negocio, camino del dinero LIVE):
-- Cuatro funciones del flujo de cobro leían la fila (orden/factura/suscripción) SIN bloqueo
-- antes de su guard de idempotencia, abriendo una condición de carrera (TOCTOU) ante entregas
-- concurrentes/duplicadas del webhook de Stripe:
--   - confirm_landing_order        -> doble ingreso/factura/descuento de inventario (#147)
--   - process_checkout_completed   -> dedup por intent sin lock (#160/#161)
--   - process_subscription_event   -> DOBLE COBRO real a la tarjeta por 2 'canceled' (#171/#172)
--   - record_invoice_payment       -> pagos parciales concurrentes pisan amount_paid (#14/#34)
--
-- Fix minimo y quirurgico (derivado del cuerpo EXACTO objeto-vivo, 1 sola linea por funcion,
-- verificado por diff):
--   * +for update en el SELECT de la fila -> serializa a los llamadores concurrentes sobre esa
--     fila; el segundo espera, re-lee el estado ya actualizado y sale por su guard (already_
--     confirmed / status paid / reversal_applied / INVOICE_NOT_PAYABLE). Sin doble efecto.
--   * process_checkout_completed: +pg_advisory_xact_lock(hashtext(_intent)) tras BEGIN ->
--     serializa el procesamiento de un mismo payment_intent y vuelve el dedup fiable.
-- Caminos DEFINER/service-role intactos; ningun cambio de logica de negocio.

begin;

-- ---- confirm_landing_order ----
CREATE OR REPLACE FUNCTION public.confirm_landing_order(_order_id uuid, _payment_method_id uuid DEFAULT NULL::uuid, _create_invoice boolean DEFAULT true, _note text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare _t uuid := current_tenant(); _o public.tenant_landing_orders%rowtype;
        _cat uuid; _pm uuid; _income uuid; _invoice uuid; _lead uuid; _name text; _phone text; _sub boolean;
        _it jsonb; _inv_id uuid; _qty numeric; _cogs numeric; _pname text; _track text; _wh uuid; _wq numeric; _cogs_layer numeric;
begin
  if not public.is_ceo_or_above() then return jsonb_build_object('status','error','code','forbidden'); end if;
  select * into _o from public.tenant_landing_orders where id = _order_id and tenant_id = _t for update;
  if not found then return jsonb_build_object('status','error','code','not_found'); end if;
  if _o.status in ('paid','refunded','canceled') then return jsonb_build_object('status','error','code','already_confirmed'); end if;
  _name := coalesce(nullif(trim(_o.customer_name),''),'Cliente web'); _phone := coalesce(_o.customer_phone,'');
  _sub := _o.order_type = 'subscription'; _pm := _payment_method_id;
  if _pm is null then select id into _pm from public.categories where tenant_id=_t and kind='payment_method' and label='Efectivo' limit 1;
    if _pm is null then insert into public.categories(tenant_id,kind,label,sort) values(_t,'payment_method','Efectivo',90) returning id into _pm; end if; end if;
  select id into _cat from public.categories where tenant_id=_t and kind='income' and label='Venta web' limit 1;
  if _cat is null then insert into public.categories(tenant_id,kind,label,sort) values(_t,'income','Venta web',86) returning id into _cat; end if;
  insert into public.income(tenant_id,category_id,payment_method_id,amount,income_date,client_reference,order_number,notes,created_by)
    values(_t,_cat,_pm,_o.total,current_date,_name,_o.order_number,'Orden web '||coalesce(_o.order_number,''),auth.uid()) returning id into _income;
  _lead := _o.linked_lead_id;
  if _lead is null then
    select id into _lead from public.leads where tenant_id=_t and ((_o.customer_email is not null and email=_o.customer_email) or (_phone<>'' and phone=_phone)) limit 1;
    if _lead is null then
      insert into public.leads(tenant_id,contact_name,phone,email,service_requested,lead_source,temperature,status,attended_by)
        values(_t,_name,_phone,_o.customer_email,'Orden web '||coalesce(_o.order_number,''),'order-web','warm','converted',auth.uid()) returning id into _lead;
    end if;
  end if;
  if _create_invoice then
    insert into public.invoices(tenant_id,client_name,phone,email,items,subtotal,tax,total,status,paid_at,payment_method_id,linked_income_id,linked_lead_id,linked_order_id,created_by)
      values(_t,_name,_o.customer_phone,_o.customer_email,_o.items,_o.subtotal,_o.tax,_o.total,'paid',now(),_pm,_income,_lead,_order_id,auth.uid()) returning id into _invoice;
  end if;
  _wh := public._default_warehouse(_t);
  for _it in select * from jsonb_array_elements(coalesce(_o.items,'[]'::jsonb)) loop
    if _it->>'kind' = 'product' then
      _qty := coalesce((_it->>'qty')::numeric, 1);
      select id, coalesce(avg_cost, unit_cost, 0), name, tracking_type into _inv_id, _cogs, _pname, _track
        from public.inventory_items where landing_product_id = (_it->>'id')::uuid and tenant_id = _t for update;
      if _inv_id is not null and _qty > 0 then
        begin
          if _track = 'none' then
            if public._costing_method(_t) = 'fifo' then
              _cogs_layer := public._deduct_fifo(_inv_id, _wh, _qty);
              insert into public.inventory_movements(tenant_id, item_id, movement_type, quantity, unit_cost, linked_order_id, notes, created_by, movement_date, warehouse_id, cogs_total, cogs_unit)
                values(_t, _inv_id, 'venta_publica', _qty, round(_cogs_layer/_qty,4), _order_id, 'Venta web #'||coalesce(_o.order_number,''), auth.uid(), current_date, _wh, _cogs_layer, round(_cogs_layer/_qty,4));
              perform public._recalc_item_total_stock(_inv_id);
            else
              select quantity into _wq from public.inventory_stock where item_id = _inv_id and warehouse_id = _wh for update;
              if coalesce(_wq, 0) - _qty < 0 then raise exception 'Stock insuficiente para %: disponible %, requerido %', _pname, coalesce(_wq, 0), _qty; end if;
              insert into public.inventory_movements(tenant_id, item_id, movement_type, quantity, unit_cost, linked_order_id, notes, created_by, movement_date, warehouse_id)
                values(_t, _inv_id, 'venta_publica', _qty, _cogs, _order_id, 'Venta web #'||coalesce(_o.order_number,''), auth.uid(), current_date, _wh);
              perform public._add_warehouse_stock(_t, _inv_id, _wh, -_qty);
              perform public._recalc_item_total_stock(_inv_id);
            end if;
          else
            perform public._deduct_fefo(_t, _inv_id, _wh, _qty, 'venta_publica', 'Venta web #'||coalesce(_o.order_number,''), _order_id, null);
          end if;
        exception when others then
          if current_setting('app.order_allow_oversell', true) = '1' and SQLERRM ilike '%insuficiente%' then
            insert into public.inventory_movements(tenant_id, item_id, movement_type, quantity, unit_cost, linked_order_id, notes, created_by, movement_date, warehouse_id)
              values(_t, _inv_id, 'venta_publica', _qty, _cogs, _order_id, 'Venta web SOBREVENTA #'||coalesce(_o.order_number,''), auth.uid(), current_date, _wh);
            perform public._add_warehouse_stock(_t, _inv_id, _wh, -_qty);
            perform public._recalc_item_total_stock(_inv_id);
            insert into public.audit_log(tenant_id, action, entity_type, entity_id, new_values, risk_level)
              values(_t, 'oversell_stock', 'inventory_item', _inv_id, jsonb_build_object('order_number', _o.order_number, 'item', _pname, 'qty', _qty), 'high');
          else
            raise;
          end if;
        end;
      end if;
    end if;
  end loop;
  perform set_config('app.order_note', coalesce(_note,'Pago confirmado'), true);
  update public.tenant_landing_orders set status='paid', payment_status='paid', paid_at=now(), linked_lead_id=_lead, linked_invoice_id=_invoice, updated_at=now(),
    cycles_paid = case when _sub then _o.cycles_paid + 1 else _o.cycles_paid end,
    last_cycle_paid_at = case when _sub then now() else last_cycle_paid_at end,
    last_cycle_notify_sent_at = case when _sub then null else last_cycle_notify_sent_at end
  where id=_order_id;
  return jsonb_build_object('status','ok','income_id',_income,'invoice_id',_invoice,'lead_id',_lead);
end $function$
;

-- ---- process_checkout_completed ----
CREATE OR REPLACE FUNCTION public.process_checkout_completed(p_tenant_id uuid, p_session jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare _iid uuid := nullif(p_session->'metadata'->>'invoice_id','')::uuid;
  _oid uuid := nullif(p_session->'metadata'->>'order_id','')::uuid;
  _amount numeric := coalesce((p_session->>'amount_total')::numeric,0)/100.0;
  _intent text := coalesce(p_session->>'payment_intent', p_session->>'id'); _ceo uuid; _pm uuid; _cl jsonb;
begin
  perform pg_advisory_xact_lock(hashtext(_intent));
  if exists (select 1 from public.stripe_payments where stripe_payment_intent_id=_intent) then return; end if;
  select user_id into _ceo from public.user_roles where tenant_id=p_tenant_id and role in ('ceo','coo','superadmin') order by role limit 1;
  if _iid is not null then
    perform set_config('request.jwt.claims', jsonb_build_object('sub',_ceo::text,'tenant_id',p_tenant_id::text,'user_role','ceo','role','authenticated')::text, true);
    perform public.record_invoice_payment(jsonb_build_object('invoice_id',_iid,'amount',_amount));
    perform set_config('request.jwt.claims','',true);
  elsif _oid is not null then
    select id into _pm from public.categories where tenant_id=p_tenant_id and kind='payment_method' and label='Tarjeta (Stripe)' limit 1;
    if _pm is null then insert into public.categories(tenant_id,kind,label,sort) values(p_tenant_id,'payment_method','Tarjeta (Stripe)',88) returning id into _pm; end if;
    perform set_config('request.jwt.claims', jsonb_build_object('sub',_ceo::text,'tenant_id',p_tenant_id::text,'user_role','ceo','role','authenticated')::text, true);
    perform set_config('app.order_allow_oversell','1', true);
    _cl := public.confirm_landing_order(_oid, _pm, true, 'Pago con tarjeta (Stripe)');
    perform set_config('app.order_allow_oversell','', true);
    perform set_config('request.jwt.claims','',true);
    if coalesce(_cl->>'status','') <> 'ok' and coalesce(_cl->>'code','') <> 'already_confirmed' then
      raise exception 'confirm_landing_order fallo (%): %', coalesce(_cl->>'code','?'), _cl::text;
    end if;
    update public.tenant_landing_orders set stripe_checkout_session_id=p_session->>'id', stripe_payment_intent_id=_intent
      where id=_oid and tenant_id=p_tenant_id;
    begin perform public._send_order_confirmation_email(_oid); exception when others then null; end;
  end if;
  insert into public.stripe_payments(tenant_id, stripe_payment_intent_id, invoice_id, landing_order_id, amount, currency, status, payment_method_type, metadata)
    values(p_tenant_id, _intent, _iid, _oid, _amount, coalesce(p_session->>'currency','usd'), 'succeeded', 'card', p_session->'metadata')
  on conflict (stripe_payment_intent_id) do nothing;
  insert into public.notifications(tenant_id, user_id, kind, title, body, entity_type, entity_id)
    select p_tenant_id, ur.user_id, 'payment_received', 'Pago recibido (Stripe)',
      '$'||to_char(_amount,'FM999999990.00')||' cobrado con tarjeta', 'invoice', _iid
    from public.user_roles ur where ur.tenant_id=p_tenant_id and ur.role in ('ceo','coo','superadmin');
end $function$
;

-- ---- process_subscription_event ----
CREATE OR REPLACE FUNCTION public.process_subscription_event(p_tenant_id uuid, p_sub jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'vault', 'extensions'
AS $function$
declare _oid uuid := nullif(p_sub->'metadata'->>'order_id','')::uuid; _o record;
        _commit int := coalesce(nullif(p_sub->'metadata'->>'commitment_cycles','')::int, 3);
        _hook numeric := coalesce(nullif(p_sub->'metadata'->>'first_cycle_price','')::numeric, 0);
        _recur numeric := coalesce(nullif(p_sub->'metadata'->>'recurring_price','')::numeric, 0);
        _rev bigint; _inv text; _pm text; _paid numeric := 0; _sk text; _name text; _cust text := p_sub->>'customer'; _st int; _resp text;
begin
  select customer_name, customer_email, customer_phone, billing_frequency, total,
    items->0->>'kind' as ik, nullif(items->0->>'id','')::uuid as iid, items->0->>'name' as inm, custom_fields,
    coalesce(cycles_paid,0) as paid, coalesce(reversal_applied,false) as rev_done
    into _o from public.tenant_landing_orders where id=_oid for update;
  insert into public.stripe_subscriptions(tenant_id, order_id, stripe_subscription_id, stripe_customer_id, item_kind, item_id, item_name,
    customer_email, customer_name, customer_phone, frequency, amount, status,
    current_period_start, current_period_end, cancel_at_period_end, canceled_at, form_data, metadata)
  values(p_tenant_id, _oid, p_sub->>'id', _cust, _o.ik, _o.iid, _o.inm,
    _o.customer_email, _o.customer_name, _o.customer_phone, _o.billing_frequency, coalesce(_o.total,0),
    coalesce(p_sub->>'status','active'),
    to_timestamp(nullif(p_sub->>'current_period_start','')::bigint), to_timestamp(nullif(p_sub->>'current_period_end','')::bigint),
    coalesce((p_sub->>'cancel_at_period_end')::boolean,false), to_timestamp(nullif(p_sub->>'canceled_at','')::bigint),
    _o.custom_fields, coalesce(p_sub->'metadata','{}'::jsonb))
  on conflict (stripe_subscription_id) do update set status=excluded.status,
    current_period_start=excluded.current_period_start, current_period_end=excluded.current_period_end,
    cancel_at_period_end=excluded.cancel_at_period_end, canceled_at=excluded.canceled_at, updated_at=now();
  -- REVERSIÓN: solo en cancelación, con oferta, compromiso incompleto, y no aplicada aún.
  if p_sub->>'status' = 'canceled' and _oid is not null and not _o.rev_done
     and _hook > 0 and _o.paid < _commit and (_recur - _hook) > 0 then
    _rev := round((_recur - _hook)*100)::bigint;
    select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id=p_tenant_id and stripe_enabled;
    select decrypted_secret into _sk from vault.decrypted_secrets where name=_name limit 1;
    if _sk is not null then
      begin
        perform http_set_curlopt('CURLOPT_TIMEOUT_MS','8000');
        -- (1) invoice DRAFT primero. NO se confía en que absorba pending invoice items: en la API moderna
        -- de Stripe una invoice nueva NO los incluye → salía en $0.00 con el item huérfano.
        select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/invoices',
          array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded',
          'customer='||_cust||'&collection_method=charge_automatically&auto_advance=false')::http_request);
        if _st <> 200 then raise exception 'invoice_create http % %', _st, left(_resp,300); end if;
        _inv := (_resp::jsonb)->>'id';
        -- (2) el item se ADJUNTA explícitamente a esa invoice (determinista) y se verifica el status.
        select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/invoiceitems',
          array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded',
          'customer='||_cust||'&invoice='||_inv||'&amount='||_rev||'&currency=usd&description='||
          public._urlencode('Reversion del descuento promocional por cancelacion anticipada. Compromiso de '||_commit||' ciclos no completado ('||_o.paid||' de '||_commit||').'))::http_request);
        if _st <> 200 then raise exception 'invoiceitem http % %', _st, left(_resp,300); end if;
        -- (3) finalizar y (4) cobrar.
        select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/invoices/'||_inv||'/finalize',
          array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded','auto_advance=true')::http_request);
        if _st <> 200 then raise exception 'finalize http % %', _st, left(_resp,300); end if;
        -- El PM del checkout queda attached al customer pero NO como default de invoices → una invoice
        -- standalone da 402 si no se le pasa explícitamente. Se resuelve la tarjeta del customer y se usa.
        select (x.content::jsonb->'data'->0->>'id') into _pm from http(('GET',
          'https://api.stripe.com/v1/payment_methods?customer='||_cust||'&type=card&limit=1',
          array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request) x;
        select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/invoices/'||_inv||'/pay',
          array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded',
          case when _pm is not null then 'payment_method='||_pm else '' end)::http_request);
        _paid := coalesce(((_resp::jsonb)->>'amount_paid')::numeric,0)/100.0;
      exception when others then
        insert into public.audit_log(tenant_id,action,entity_type,entity_id,new_values,risk_level)
          values(p_tenant_id,'subscription_reversal_failed','order',_oid,
            jsonb_build_object('error',sqlerrm,'amount',_rev,'invoice',_inv),'high');
        return;
      end;
      -- (5) el audit refleja el RESULTADO REAL del cobro, no la intención: solo se marca aplicada si cobró.
      if _paid > 0 then
        update public.tenant_landing_orders set reversal_applied=true where id=_oid;
        insert into public.audit_log(tenant_id,action,entity_type,entity_id,new_values,risk_level)
          values(p_tenant_id,'subscription_reversal_applied','order',_oid,
            jsonb_build_object('amount',_rev,'amount_paid',_paid,'invoice',_inv,'cycles_paid',_o.paid,'commitment',_commit),'medium');
      else
        insert into public.audit_log(tenant_id,action,entity_type,entity_id,new_values,risk_level)
          values(p_tenant_id,'subscription_reversal_failed','order',_oid,
            jsonb_build_object('reason','invoice_not_paid','amount',_rev,'invoice',_inv,'invoice_status',_st),'high');
      end if;
      else  -- PATH SILENCIOSO 2: sin secret en Vault la reversión DEBIDA no ocurre y antes no dejaba rastro.
        insert into public.audit_log(tenant_id,action,entity_type,entity_id,new_values,risk_level)
          values(p_tenant_id,'subscription_reversal_failed','order',_oid,
            jsonb_build_object('reason','no_stripe_secret','amount',_rev,
              'cycles_paid',_o.paid,'commitment',_commit,'subscription',p_sub->>'id'),'high');
    end if;
  -- PATH SILENCIOSO 1: el cliente cumplió el compromiso → NO se reversa (correcto), pero antes salía sin
  -- registrar la decisión. `elsif` acotado (no `else`) para no loguear en cada subscription.created/updated.
  elsif p_sub->>'status' = 'canceled' and _oid is not null and not _o.rev_done
        and _hook > 0 and _o.paid >= _commit then
    insert into public.audit_log(tenant_id,action,entity_type,entity_id,new_values,risk_level)
      values(p_tenant_id,'subscription_cancelled_after_commitment','order',_oid,
        jsonb_build_object('reason','commitment_fulfilled','cycles_paid',_o.paid,'commitment',_commit,
          'subscription',p_sub->>'id','hook_price',_hook,'recurring_price',_recur),'low');
  end if;
end $function$
;

-- ---- record_invoice_payment ----
CREATE OR REPLACE FUNCTION public.record_invoice_payment(_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare _tenant uuid := current_tenant(); _iid uuid := (_payload->>'invoice_id')::uuid; _amount numeric := (_payload->>'amount')::numeric;
  _inv public.invoices%rowtype; _pdate date := coalesce((_payload->>'payment_date')::date, current_date);
  _pm uuid; _cat uuid; _income uuid; _payment uuid; _new_paid numeric; _new_balance numeric; _new_status text;
begin
  if not public.can_access_module('billing','edit') then raise exception 'NOT_AUTHORIZED'; end if;
  select * into _inv from public.invoices where id = _iid and tenant_id = _tenant for update;
  if not found then raise exception 'INVOICE_NOT_FOUND'; end if;
  if _inv.status in ('paid','cancelled') then raise exception 'INVOICE_NOT_PAYABLE'; end if;
  if _amount is null or _amount <= 0 then raise exception 'INVALID_AMOUNT'; end if;
  _new_paid := _inv.amount_paid + _amount;
  if _new_paid > _inv.total + 0.01 then raise exception 'OVERPAYMENT'; end if;
  _new_balance := round(_inv.total - _new_paid, 2);
  _new_status := case when _new_balance <= 0.01 then 'paid' else 'partially_paid' end;
  -- método de pago (categoría, como el flujo legacy): dado → factura → 'Efectivo'
  _pm := coalesce((_payload->>'payment_method_id')::uuid, _inv.payment_method_id);
  if _pm is null then
    select id into _pm from categories where tenant_id=_tenant and kind='payment_method' and label='Efectivo' limit 1;
    if _pm is null then insert into categories(tenant_id,kind,label,sort) values(_tenant,'payment_method','Efectivo',90) returning id into _pm; end if;
  end if;
  select id into _cat from categories where tenant_id=_tenant and kind='income' and label='Facturación' limit 1;
  if _cat is null then insert into categories(tenant_id,kind,label,sort) values(_tenant,'income','Facturación',85) returning id into _cat; end if;
  insert into income(tenant_id, category_id, payment_method_id, amount, income_date, client_reference, notes, created_by)
    values(_tenant, _cat, _pm, _amount, _pdate, _inv.client_name, 'Pago factura '||coalesce(_inv.invoice_number,''), auth.uid())
    returning id into _income;
  insert into public.invoice_payments(tenant_id, invoice_id, amount, payment_method_id, payment_date, reference, notes, linked_income_id, created_by)
    values(_tenant, _iid, _amount, _pm, _pdate, _payload->>'reference', _payload->>'notes', _income, auth.uid())
    returning id into _payment;
  update public.invoices set amount_paid = _new_paid, status = _new_status,  -- balance lo deriva trg_invoice_balance
    payment_method_id = _pm, linked_income_id = _income,
    paid_at = case when _new_status = 'paid' then now() else paid_at end
  where id = _iid;
  return jsonb_build_object('status','ok','payment_id',_payment,'amount_paid',_new_paid,'balance',_new_balance,'invoice_status',_new_status);
end $function$
;

commit;
