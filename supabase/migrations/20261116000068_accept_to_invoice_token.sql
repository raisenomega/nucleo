-- Aceptar cotización → factura pagable al instante.
-- Con fulfillment OFF, aceptar auto-crea la factura (ya pasaba). Ahora _public_quote_respond
-- devuelve el public_token de esa factura → la pantalla de aprobación redirige al cliente a
-- /factura/{token} (factura branded + botón de pago) en vez de la pantalla de "gracias".
-- _tok queda NULL si fulfillment ON o si fue rechazo → el front cae grácil al "gracias" actual.
create or replace function public._public_quote_respond(_token text, _decision text, _note text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
declare _hash text; _a record; _q record; _prev text; _cid uuid := gen_random_uuid(); _inv uuid; _tok text;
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
  update public.quote_approvals set response = _decision, responded_at = now(),
         client_response_note = nullif(trim(coalesce(_note,'')),'') where id = _a.id;
  perform set_config('request.jwt.claims',
    (jsonb_build_object('user_role','ceo','tenant_id',_q.tenant_id::text)
     || case when _q.created_by is not null then jsonb_build_object('sub',_q.created_by::text) else '{}'::jsonb end)::text, true);
  if _decision = 'accepted' then
    update public.quotes set status = 'accepted', responded_at = now() where id = _q.id;
    if not coalesce((select fulfillment_enabled from public.tenants where id = _q.tenant_id), false) then
      _inv := public.convert_quote_to_invoice(_q.id);
      select public_token into _tok from public.invoices where id = _inv;
    end if;
  else
    update public.quotes set status = 'rejected', responded_at = now() where id = _q.id;
  end if;
  perform set_config('request.jwt.claims', coalesce(_prev,'{}'), true);
  return jsonb_build_object('status','ok','decision',_decision,'tenant_display_name',_q.display_name,'tenant_contact_phone',_q.contact_phone,'invoice_token',_tok);
exception when others then
  perform set_config('request.jwt.claims', coalesce(_prev,'{}'), true);
  raise warning '_public_quote_respond [%] sqlstate=% msg=%', _cid, sqlstate, sqlerrm;
  return jsonb_build_object('status','error');
end $function$;
