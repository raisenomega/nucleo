-- FEATURE · Portal del cliente — H.1a: ligar customer_id a la cotización AL ACEPTAR (base del recibo).
-- SSOT: docs-nucleo/02-portal-cliente-cuenta-login.md (§6, H.1a).
--
-- Las quotes del chat (E.1, _public_create_quote) nacen con customer_id = null → el trigger
-- trg_ensure_quote_so (R2) NO crea la Orden de Venta en tenants con fulfillment (exige customer_id),
-- y la factura sin fulfillment no queda ligada al cliente del CRM. Fix: al ACEPTAR (venta real,
-- principio M4/M5 — NO al crear el borrador), resolver el customer_profiles por email vía
-- _resolve_customer_by_email y setear customer_id EN EL MISMO update que pone 'accepted', para que el
-- trigger BEFORE UPDATE lo vea. Solo si está null (no pisa un link existente) y si hay email.
-- CREATE OR REPLACE (misma firma jsonb) → conserva grants; cero cambio en el resto del flujo.

create or replace function public._public_quote_respond(_token text, _decision text, _note text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $fn$
declare _hash text; _a record; _q record; _prev text; _cust uuid; _cid uuid := gen_random_uuid();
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
    -- H.1a: venta real → asegurar customer_id (solo si falta) para la cadena SO/factura y el portal.
    if _q.customer_id is null then
      _cust := public._resolve_customer_by_email(_q.tenant_id, _q.client_email, _q.client_name, _q.client_phone);
    end if;
    update public.quotes
       set status = 'accepted', responded_at = now(),
           customer_id = coalesce(customer_id, _cust)
     where id = _q.id;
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
