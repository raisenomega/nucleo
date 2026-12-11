-- BUG-1 (auditoría 2026-12-10) — restaurar invoice_token en la respuesta de aceptación.
-- Raíz: la migración 20261210000070 (H.1a) hizo CREATE OR REPLACE de _public_quote_respond partiendo
-- del cuerpo de 20261115000038 (que NO devolvía invoice_token) y le agregó el customer_id, revirtiendo
-- sin querer el invoice_token que había añadido 20261116000068. Efecto: al aceptar una cotización
-- (fulfillment OFF) la factura se crea pero la respuesta ya no trae su token -> QuoteApprovalView nunca
-- renderiza "Pagar con tarjeta ahora" (DirectInvoicePayButton solo monta si done.invoice tiene valor) ->
-- APR-PAY-DIRECT (PR #708) queda sin efecto. Fix: capturar el id de la factura de convert_quote_to_invoice,
-- leer su public_token y devolverlo como invoice_token (NULL si fulfillment ON o si fue rechazo).
-- CREATE OR REPLACE (misma firma) -> conserva grants (anon, authenticated); no reintroduce EXECUTE a PUBLIC.
-- Preserva INTEGRA la logica de H.1a (customer_id al aceptar) de la migr 070.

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
    -- H.1a (intacto): venta real -> asegurar customer_id (solo si falta) para la cadena SO/factura y el portal.
    if _q.customer_id is null then
      _cust := public._resolve_customer_by_email(_q.tenant_id, _q.client_email, _q.client_name, _q.client_phone);
    end if;
    update public.quotes
       set status = 'accepted', responded_at = now(),
           customer_id = coalesce(customer_id, _cust)
     where id = _q.id;
    if not coalesce((select fulfillment_enabled from public.tenants where id = _q.tenant_id), false) then
      _inv := public.convert_quote_to_invoice(_q.id);                      -- BUG-1: capturar id de la factura
      select public_token into _tok from public.invoices where id = _inv;  -- BUG-1: su token pagable
    end if;
  else
    update public.quotes set status = 'rejected', responded_at = now() where id = _q.id;
  end if;
  perform set_config('request.jwt.claims', coalesce(_prev,'{}'), true);
  return jsonb_build_object('status','ok','decision',_decision,
    'tenant_display_name',_q.display_name,'tenant_contact_phone',_q.contact_phone,
    'invoice_token',_tok);                                                 -- BUG-1: restaurado (NULL si no aplica)
exception when others then
  perform set_config('request.jwt.claims', coalesce(_prev,'{}'), true);
  raise warning '_public_quote_respond [%] sqlstate=% msg=% token_hash=%', _cid, sqlstate, sqlerrm, _hash;
  return jsonb_build_object('status','error');
end $fn$;
