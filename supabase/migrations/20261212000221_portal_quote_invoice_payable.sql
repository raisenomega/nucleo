-- R-Pay3.4: factura de cotización aceptada = visible y pagable en el portal con la tarjeta guardada.
-- (1) RLS aditiva: el cliente ve sus facturas por customer_id (NO solo linked_order_id), excluyendo draft
--     (no expone borradores del staff). (2) al aceptar por el LINK PÚBLICO, la factura pasa draft→sent
--     (emitida; la conversión manual del staff sigue naciendo draft). (3) ownership del cobro por customer_id.
-- No toca el pago público (invitado → Stripe) ni el flujo que ve el cliente en la cotización.

-- (1) visibilidad por customer_id (aditiva; OR con inv_customer_select)
drop policy if exists inv_customer_select_by_customer on public.invoices;
create policy inv_customer_select_by_customer on public.invoices for select using (
  status <> 'draft' and customer_id in (
    select cp.id from public.customer_profiles cp where cp.user_id = auth.uid()
  )
);

-- (2) _public_quote_respond: al aceptar por el link, emitir la factura (draft→sent). +1 línea sobre el cuerpo vivo.
create or replace function public._public_quote_respond(_token text, _decision text, _note text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $fn$
declare _hash text; _a record; _q record; _prev text; _cust uuid; _inv uuid; _tok text; _cid uuid := gen_random_uuid();
begin
  _prev := current_setting('request.jwt.claims', true);
  if _decision not in ('accepted','rejected') then return jsonb_build_object('status','bad_decision'); end if;
  _hash := encode(digest(_token,'sha256'),'hex');
  if public._public_rate_hit(_hash) > 30 then return jsonb_build_object('status','rate_limited'); end if;
  select * into _a from public.quote_approvals where token_hash = _hash;
  if not found then return jsonb_build_object('status','not_found'); end if;
  if _a.expires_at <= now() then return jsonb_build_object('status','expired'); end if;
  if _a.responded_at is not null then return jsonb_build_object('status','already_responded'); end if;
  select q.id, q.tenant_id, q.created_by, q.customer_id, q.client_name, q.client_email, q.client_phone,
         t.display_name, t.contact_phone
    into _q from public.quotes q join public.tenants t on t.id = q.tenant_id where q.id = _a.quote_id;
  update public.quote_approvals
     set response = _decision, responded_at = now(),
         client_response_note = nullif(trim(coalesce(_note,'')),'')
   where id = _a.id;
  perform set_config('request.jwt.claims',
    (jsonb_build_object('user_role','ceo','tenant_id',_q.tenant_id::text)
     || case when _q.created_by is not null then jsonb_build_object('sub',_q.created_by::text) else '{}'::jsonb end
    )::text, true);
  if _decision = 'accepted' then
    if _q.customer_id is null then
      _cust := public._resolve_customer_by_email(_q.tenant_id, _q.client_email, _q.client_name, _q.client_phone);
    end if;
    update public.quotes
       set status = 'accepted', responded_at = now(),
           customer_id = coalesce(customer_id, _cust)
     where id = _q.id;
    if not coalesce((select fulfillment_enabled from public.tenants where id = _q.tenant_id), false) then
      _inv := public.convert_quote_to_invoice(_q.id);
      select public_token into _tok from public.invoices where id = _inv;
      update public.invoices set status = 'sent' where id = _inv and status = 'draft';  -- R-Pay3.4: emitida → pagable en el portal
    end if;
  else
    update public.quotes set status = 'rejected', responded_at = now() where id = _q.id;
  end if;
  perform set_config('request.jwt.claims', coalesce(_prev,'{}'), true);
  return jsonb_build_object('status','ok','decision',_decision,
    'tenant_display_name',_q.display_name,'tenant_contact_phone',_q.contact_phone,
    'invoice_token',_tok);
exception when others then
  perform set_config('request.jwt.claims', coalesce(_prev,'{}'), true);
  raise warning '_public_quote_respond [%] sqlstate=% msg=% token_hash=%', _cid, sqlstate, sqlerrm, _hash;
  return jsonb_build_object('status','error');
end $fn$;

-- (3) ownership del cobro por customer_id (mi perfil) O linked_order_id (orden mía). Monto = balance de la factura.
create or replace function public.portal_pay_invoice_saved_pm(p_invoice_id uuid)
  returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions' as $$
declare _uid uuid := auth.uid(); _mypid uuid; _tid uuid; _cid text; _inv public.invoices%rowtype;
        _amount numeric; _res jsonb; _ceo uuid; _pm uuid;
begin
  if _uid is null then return jsonb_build_object('ok',false,'status','no_auth'); end if;
  select id, tenant_id, stripe_customer_id into _mypid, _tid, _cid from public.customer_profiles where user_id = _uid limit 1;
  if _tid is null then return jsonb_build_object('ok',false,'status','not_found'); end if;
  if _cid is null then return jsonb_build_object('ok',false,'status','no_pm'); end if;
  select * into _inv from public.invoices where id = p_invoice_id and tenant_id = _tid for update;
  if _inv.id is null then return jsonb_build_object('ok',false,'status','not_found'); end if;
  if not (_inv.customer_id = _mypid
          or exists (select 1 from public.tenant_landing_orders o where o.id = _inv.linked_order_id and o.customer_email = auth.email()))
    then return jsonb_build_object('ok',false,'status','not_found'); end if;
  if _inv.status not in ('sent','overdue','partially_paid') then return jsonb_build_object('ok',false,'status','not_payable'); end if;
  _amount := round(coalesce(_inv.balance, _inv.total - coalesce(_inv.amount_paid,0)), 2);
  if _amount <= 0 then return jsonb_build_object('ok',false,'status','not_payable'); end if;
  _res := public.portal_charge_saved_pm(_tid, _cid, (round(_amount*100))::bigint, 'usd',
    'Factura '||coalesce(_inv.invoice_number,''), 'inv_pay_'||p_invoice_id::text, null, _inv.linked_order_id,
    jsonb_build_object('invoice_id', p_invoice_id));
  if coalesce((_res->>'ok')::boolean, false) is not true then return _res; end if;
  select user_id into _ceo from public.user_roles where tenant_id=_tid and role in ('ceo','coo','superadmin') order by role limit 1;
  perform set_config('request.jwt.claims', jsonb_build_object('sub',_ceo::text,'tenant_id',_tid::text,'user_role','ceo','role','authenticated')::text, true);
  select id into _pm from public.categories where tenant_id=_tid and kind='payment_method' and label='Tarjeta (Stripe)' limit 1;
  if _pm is null then insert into public.categories(tenant_id,kind,label,sort) values(_tid,'payment_method','Tarjeta (Stripe)',88) returning id into _pm; end if;
  begin
    perform public.record_invoice_payment(jsonb_build_object('invoice_id',p_invoice_id,'amount',_amount,'payment_method_id',_pm,'notes','Pago con tarjeta guardada (portal)'));
  exception when others then
    insert into public.audit_log(tenant_id,action,entity_type,entity_id,new_values,risk_level)
      values(_tid,'invoice_charge_mark_failed','invoice',p_invoice_id,
        jsonb_build_object('error',sqlerrm,'amount',_amount,'charge',_res),'high');
  end;
  perform set_config('request.jwt.claims','',true);
  return _res;
end $$;

revoke execute on function public.portal_pay_invoice_saved_pm(uuid) from public, anon;
grant execute on function public.portal_pay_invoice_saved_pm(uuid) to authenticated;
