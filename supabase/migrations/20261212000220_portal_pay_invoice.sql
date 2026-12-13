-- R-Pay3.3: pagar una factura del portal con la tarjeta guardada (off_session).
-- El monto sale de la FACTURA (balance), nunca del cliente. Ownership forzado (factura del order del cliente).
-- Marca pagada por el camino contable canónico record_invoice_payment, impersonando al CEO (igual que el webhook
-- process_checkout_completed) para pasar su guard de billing. Idempotency-Key evita doble cargo en reintentos.

-- Factura del cliente logueado (o vacío). Espejo de _customer_order: ownership vía linked_order_id → order del cliente.
create or replace function public._customer_invoice(_invoice_id uuid)
  returns public.invoices language sql stable security definer set search_path to 'public' as $$
  select i.* from public.invoices i
  where i.id = _invoice_id and i.linked_order_id in (
    select o.id from public.tenant_landing_orders o
    where o.customer_email = auth.email()
      and exists (select 1 from public.customer_profiles cp where cp.user_id = auth.uid() and cp.tenant_id = o.tenant_id)
  );
$$;

create or replace function public.portal_pay_invoice_saved_pm(p_invoice_id uuid)
  returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions' as $$
declare _uid uuid := auth.uid(); _tid uuid; _cid text; _own public.invoices%rowtype; _inv public.invoices%rowtype;
        _amount numeric; _res jsonb; _ceo uuid; _pm uuid;
begin
  if _uid is null then return jsonb_build_object('ok',false,'status','no_auth'); end if;
  _own := public._customer_invoice(p_invoice_id);
  if _own.id is null then return jsonb_build_object('ok',false,'status','not_found'); end if;
  select tenant_id, stripe_customer_id into _tid, _cid from public.customer_profiles where user_id = _uid limit 1;
  if _cid is null then return jsonb_build_object('ok',false,'status','no_pm'); end if;
  select * into _inv from public.invoices where id = p_invoice_id and tenant_id = _tid for update;
  if _inv.id is null then return jsonb_build_object('ok',false,'status','not_found'); end if;
  if _inv.status not in ('sent','overdue','partially_paid') then return jsonb_build_object('ok',false,'status','not_payable'); end if;
  _amount := round(coalesce(_inv.balance, _inv.total - coalesce(_inv.amount_paid,0)), 2);
  if _amount <= 0 then return jsonb_build_object('ok',false,'status','not_payable'); end if;
  -- cobro off_session (primitivo sellado; monto de la factura)
  _res := public.portal_charge_saved_pm(_tid, _cid, (round(_amount*100))::bigint, 'usd',
    'Factura '||coalesce(_inv.invoice_number,''), 'inv_pay_'||p_invoice_id::text, null, _inv.linked_order_id,
    jsonb_build_object('invoice_id', p_invoice_id));
  if coalesce((_res->>'ok')::boolean, false) is not true then return _res; end if;
  -- marcar pagada por el camino contable canónico, impersonando al CEO (como el webhook de Stripe)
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
