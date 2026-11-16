-- 🔴 Fix: la orden web pagada por Stripe no posteaba ingreso/inventario/factura/lead.
--
-- Causa: process_checkout_completed rama ORDEN solo hacía status='paid' + notificaba. El camino
-- manual/ATH (confirm_landing_order) SÍ hace todo (income 'Venta web' + factura paid + inventario + lead).
-- Evidencia auditoría: 17/17 órdenes pagadas por tarjeta con income_rows=0.
--
-- Fix: la rama orden del webhook ahora REUSA confirm_landing_order (vía impersonación CEO, igual que la
-- rama factura) con método de pago 'Tarjeta (Stripe)'. Una sola fuente de verdad: Stripe y ATH reconcilian
-- idéntico.
--
-- Política de sobreventa (decisión del dueño): como la tarjeta YA se cobró, un faltante de stock NO debe
-- bloquear el registro del dinero. confirm_landing_order gana un modo "sobreventa" por GUC
-- (app.order_allow_oversell='1'): ante un error de stock insuficiente descuenta igual (stock queda en
-- negativo, visible en el ítem y el producto de landing) y deja marca en audit_log. El camino manual/ATH
-- NO pone el GUC → mantiene el bloqueo de siempre.

-- 1) confirm_landing_order: envuelve el descuento por ítem; bajo el GUC, sobreventa en vez de abortar.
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
  select * into _o from public.tenant_landing_orders where id = _order_id and tenant_id = _t;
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
          -- Sobreventa (solo cuando el llamador lo habilita, p.ej. el webhook de Stripe tras cobrar la tarjeta):
          -- un faltante de stock NO bloquea el registro del dinero → se descuenta en negativo + marca.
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
end $function$;

-- 2) process_checkout_completed: rama ORDEN reconcilia vía confirm_landing_order (antes solo marcaba paid).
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
  if exists (select 1 from public.stripe_payments where stripe_payment_intent_id=_intent) then return; end if;
  select user_id into _ceo from public.user_roles where tenant_id=p_tenant_id and role in ('ceo','coo','superadmin') order by role limit 1;
  if _iid is not null then
    perform set_config('request.jwt.claims', jsonb_build_object('sub',_ceo::text,'tenant_id',p_tenant_id::text,'user_role','ceo','role','authenticated')::text, true);
    perform public.record_invoice_payment(jsonb_build_object('invoice_id',_iid,'amount',_amount));
    perform set_config('request.jwt.claims','',true);
  elsif _oid is not null then
    -- Método de pago 'Tarjeta (Stripe)' para que el ingreso no caiga a 'Efectivo'.
    select id into _pm from public.categories where tenant_id=p_tenant_id and kind='payment_method' and label='Tarjeta (Stripe)' limit 1;
    if _pm is null then insert into public.categories(tenant_id,kind,label,sort) values(p_tenant_id,'payment_method','Tarjeta (Stripe)',88) returning id into _pm; end if;
    -- Reconcilia igual que ATH (income + factura paid + inventario + lead) con impersonación CEO y sobreventa habilitada.
    perform set_config('request.jwt.claims', jsonb_build_object('sub',_ceo::text,'tenant_id',p_tenant_id::text,'user_role','ceo','role','authenticated')::text, true);
    perform set_config('app.order_allow_oversell','1', true);
    _cl := public.confirm_landing_order(_oid, _pm, true, 'Pago con tarjeta (Stripe)');
    perform set_config('app.order_allow_oversell','', true);
    perform set_config('request.jwt.claims','',true);
    -- Si no reconcilió (y no es que ya estaba confirmado), aborta → webhook 500 → Stripe reintenta (SIDE-5).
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
end $function$;
