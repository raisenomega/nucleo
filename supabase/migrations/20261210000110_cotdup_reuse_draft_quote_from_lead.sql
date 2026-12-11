-- COT-DUP-1 — Duplicado de cotización por lead.
-- Raíz: generate_quote_from_lead SIEMPRE insertaba una cotización nueva, nunca reusaba.
--       Editar el lead (ej. +$1) no re-sincronizaba la cotización ya creada, y "crear nueva"
--       acumulaba duplicados del mismo lead (#320 + #322).
-- Fix (decisión del dueño 2026-12-10): si la ÚLTIMA cotización del lead está en 'draft',
--       se ACTUALIZA ese borrador (re-sincroniza items/total/cliente). Si ya fue enviada/
--       aceptada/rechazada (bloqueada), se inserta una NUEVA revisión. Cero duplicado del borrador.

create or replace function public.generate_quote_from_lead(p_lead_id uuid)
 returns uuid language plpgsql security definer set search_path to 'public' as $$
declare _tenant uuid := current_tenant(); _lead public.leads%rowtype; _q uuid; _qstatus text;
        _items jsonb; _sub numeric; _tax numeric; _tot numeric; _cid uuid;
begin
  if not public.can_access_module('quotes','create') then raise exception 'No autorizado'; end if;
  select * into _lead from leads where id = p_lead_id and tenant_id = _tenant;
  if not found then raise exception 'Lead no encontrado'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('description',description,'quantity',quantity,'unit_price',unit_price,
           'tax_pct',tax_pct,'discount_pct',discount_pct,'line_total',line_total) order by sort),'[]'::jsonb),
         coalesce(sum(quantity*unit_price*(1-discount_pct/100)),0), coalesce(sum(line_total),0)
    into _items, _sub, _tot from lead_items where lead_id = p_lead_id and tenant_id = _tenant;
  if _tot = 0 and coalesce(_lead.quoted_price,0) > 0 then
    _items := jsonb_build_array(jsonb_build_object('description',_lead.service_requested,'quantity',1,'unit_price',_lead.quoted_price,'tax_pct',0,'discount_pct',0,'line_total',_lead.quoted_price));
    _sub := _lead.quoted_price; _tot := _lead.quoted_price;
  end if;
  _tax := _tot - _sub;
  _cid := public._resolve_customer_by_email(_tenant, _lead.email, _lead.contact_name, _lead.phone, 'lead');  -- lead sin email → NULL, OK
  -- COT-DUP-1: última cotización del lead. Si es borrador → actualizar; si está bloqueada → nueva revisión.
  select id, status into _q, _qstatus from quotes
    where linked_lead_id = p_lead_id and tenant_id = _tenant
    order by created_at desc limit 1;
  if _q is not null and _qstatus = 'draft' then
    update quotes set client_name = _lead.contact_name, client_phone = _lead.phone, client_email = _lead.email,
      client_address = _lead.address, customer_id = coalesce(_cid, customer_id), items = _items,
      subtotal = _sub, tax_total = _tax, total = _tot, valid_until = current_date + 15
      where id = _q and tenant_id = _tenant;
  else
    insert into quotes(tenant_id, client_name, client_phone, client_email, client_address, customer_id, items, subtotal, tax_total, total, status, valid_until, linked_lead_id, created_by)
      values(_tenant, _lead.contact_name, _lead.phone, _lead.email, _lead.address, _cid, _items, _sub, _tax, _tot, 'draft', current_date + 15, p_lead_id, auth.uid())
      returning id into _q;
  end if;
  -- Back-link del lead al cliente resuelto (prospectivo; no sobreescribe si ya estaba linkeado).
  if _cid is not null then
    update leads set customer_id = _cid where id = p_lead_id and tenant_id = _tenant and customer_id is null;
  end if;
  return _q;
end $$;
