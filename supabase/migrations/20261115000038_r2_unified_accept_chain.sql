-- R2 · Aceptación unificada (ver docs-nucleo/AUDIT-FLUJO-VENTA.md, decisión 2 / opción 🅰️). Al aceptar un
-- quote POR CUALQUIER VÍA (botón interno O cliente desde el link público), un trigger crea la ORDEN DE VENTA
-- ligada y deja la quote 'converted'. Una venta = una cadena, sin importar quién la gatilla. Factura on-demand
-- (basis-aware por R3b). Solo para tenants con fulfillment activo; sin fulfillment conserva su vía de factura.

-- 1) Trigger: al pasar a aceptado/convertido, si hay cliente + fulfillment + no existe SO → crea la SO ligada.
create or replace function public._ensure_quote_so()
returns trigger language plpgsql security definer set search_path = public as $$
declare _so uuid; _items jsonb;
begin
  if new.status in ('accepted','converted') and coalesce(old.status,'') not in ('accepted','converted')
     and new.customer_id is not null
     and coalesce((select fulfillment_enabled from public.tenants where id = new.tenant_id), false)
     and not exists (select 1 from public.sales_orders so where so.quote_id = new.id) then
    select coalesce(jsonb_agg(jsonb_build_object(
        'description', ql.description, 'quantity', ql.quantity, 'unit_price', ql.unit_price,
        'discount_pct', ql.discount_pct, 'tax_pct', ql.tax_pct, 'product_id', ql.product_id,
        'item_id', (select id from public.inventory_items i where i.landing_product_id = ql.product_id and i.tenant_id = new.tenant_id))
      order by ql.sort), '[]'::jsonb)
      into _items from public.quote_line_items ql where ql.quote_id = new.id;
    insert into public.sales_orders(tenant_id, customer_id, quote_id, payment_terms, notes_customer, status, created_by)
      values (new.tenant_id, new.customer_id, new.id, nullif(new.terms, ''), new.notes, 'draft', new.created_by)
      returning id into _so;
    perform public._insert_so_items(_so, new.tenant_id, _items);
    new.status := 'converted';
  end if;
  return new;
end $$;
drop trigger if exists trg_ensure_quote_so on public.quotes;
create trigger trg_ensure_quote_so before update of status on public.quotes
  for each row execute function public._ensure_quote_so();

-- 2) convert_quote_to_invoice: permitir también desde 'converted' (factura on-demand tras crear la SO).
create or replace function public.convert_quote_to_invoice(p_quote_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare _tenant uuid := current_tenant(); _q public.quotes%rowtype; _inv uuid; _terms text; _cdays int; _due date;
begin
  if not public.can_access_module('quotes','edit') then raise exception 'No autorizado'; end if;
  select * into _q from quotes where id = p_quote_id and tenant_id = _tenant;
  if not found then raise exception 'Cotización no encontrada'; end if;
  if _q.linked_invoice_id is not null then raise exception 'Cotización ya convertida'; end if;
  if _q.status not in ('accepted','converted') then raise exception 'La cotización debe estar aceptada'; end if;
  if _q.customer_id is not null then
    select payment_terms, payment_terms_custom_days into _terms, _cdays from customer_profiles where id = _q.customer_id;
  end if;
  _due := current_date + public._payment_terms_days(coalesce(_terms, 'immediate'), _cdays);
  insert into invoices(tenant_id, client_name, phone, email, customer_id, due_date, items, subtotal, tax, total, status, linked_lead_id, linked_quote_id, created_by)
    values(_tenant, _q.client_name, _q.client_phone, _q.client_email, _q.customer_id, _due, _q.items, _q.subtotal, _q.tax_total, _q.total, 'draft', _q.linked_lead_id, p_quote_id, auth.uid())
    returning id into _inv;
  update quotes set status='converted', linked_invoice_id=_inv, responded_at=coalesce(responded_at, now()) where id=p_quote_id;
  return _inv;
end $$;

-- 3) Aceptación pública (cliente da Aceptar en el link): fulfillment → el trigger crea la SO (sin factura
--    forzada, opción 🅰️); sin fulfillment → se genera factura (su modelo).
create or replace function public._public_quote_respond(_token text, _decision text, _note text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $fn$
declare _hash text; _a record; _q record; _prev text; _cid uuid := gen_random_uuid();
begin
  _prev := current_setting('request.jwt.claims', true);
  if _decision not in ('accepted','rejected') then return jsonb_build_object('status','bad_decision'); end if;
  _hash := encode(digest(_token,'sha256'),'hex');
  if public._public_rate_hit(_hash) > 30 then return jsonb_build_object('status','rate_limited'); end if;
  select * into _a from public.quote_approvals where token_hash = _hash;
  if not found then return jsonb_build_object('status','not_found'); end if;
  if _a.expires_at <= now() then return jsonb_build_object('status','expired'); end if;
  if _a.responded_at is not null then return jsonb_build_object('status','already_responded'); end if;
  select q.id, q.tenant_id, q.created_by, t.display_name, t.contact_phone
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
    update public.quotes set status = 'accepted', responded_at = now() where id = _q.id;
    if not coalesce((select fulfillment_enabled from public.tenants where id = _q.tenant_id), false) then
      perform public.convert_quote_to_invoice(_q.id);
    end if;
  else
    update public.quotes set status = 'rejected', responded_at = now() where id = _q.id;
  end if;
  perform set_config('request.jwt.claims', coalesce(_prev,'{}'), true);
  return jsonb_build_object('status','ok','decision',_decision,
    'tenant_display_name',_q.display_name,'tenant_contact_phone',_q.contact_phone);
exception when others then
  perform set_config('request.jwt.claims', coalesce(_prev,'{}'), true);
  raise warning '_public_quote_respond [%] sqlstate=% msg=% token_hash=%', _cid, sqlstate, sqlerrm, _hash;
  return jsonb_build_object('status','error');
end $fn$;

-- 4) Backfill: todo quote aceptado/convertido SIN SO (fulfillment + cliente) → se le crea la SO ligada; las
--    2 colgadas ('accepted' sin nada) pasan a 'converted'. Cierra la cadena de los existentes.
do $$
declare _q record; _so uuid; _items jsonb;
begin
  for _q in
    select q.* from public.quotes q join public.tenants t on t.id = q.tenant_id
    where q.status in ('accepted','converted') and q.customer_id is not null
      and coalesce(t.fulfillment_enabled,false)
      and not exists (select 1 from public.sales_orders so where so.quote_id = q.id)
  loop
    select coalesce(jsonb_agg(jsonb_build_object(
        'description', ql.description, 'quantity', ql.quantity, 'unit_price', ql.unit_price,
        'discount_pct', ql.discount_pct, 'tax_pct', ql.tax_pct, 'product_id', ql.product_id,
        'item_id', (select id from public.inventory_items i where i.landing_product_id = ql.product_id and i.tenant_id = _q.tenant_id))
      order by ql.sort), '[]'::jsonb)
      into _items from public.quote_line_items ql where ql.quote_id = _q.id;
    insert into public.sales_orders(tenant_id, customer_id, quote_id, payment_terms, notes_customer, status, created_by)
      values (_q.tenant_id, _q.customer_id, _q.id, nullif(_q.terms,''), _q.notes, 'draft', _q.created_by)
      returning id into _so;
    perform public._insert_so_items(_so, _q.tenant_id, _items);
    update public.quotes set status='converted' where id=_q.id and status='accepted';
  end loop;
end $$;
