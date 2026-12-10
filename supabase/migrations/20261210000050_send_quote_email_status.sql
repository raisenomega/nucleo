-- FEATURE · Cotizaciones — envío de email HONESTO: send_quote devuelve el estado REAL de entrega.
-- SSOT: docs-nucleo/01-agente-chat-cotizacion-envio.md (§8, envío manual honesto).
--
-- Antes: _notify_quote_sent (migr 122/123) tragaba TODO fallo (sin resend_api_key, Resend no-2xx, excepción)
-- y devolvía void → send_quote void → la UI mostraba "enviado" aunque el correo nunca saliera.
-- Ahora: _notify_quote_sent devuelve el estado ('sent'|'failed'|'no_key'|'no_email') y send_quote lo propaga
-- en jsonb {status, email} para que el cliente confirme de verdad. CERO cambio de lógica de envío (mismo
-- Resend, mismo _quote_email_html, mismo search_path = public, extensions). Cambio de tipo de retorno → DROP.
-- _public_send_quote (G.2) NO usa _notify_quote_sent (inlinea su propio http), no se ve afectada.

drop function if exists public.send_quote(uuid, text[], text, text);
drop function if exists public._notify_quote_sent(uuid, text, text);

create function public._notify_quote_sent(p_quote_id uuid, p_token_plain text, p_message text)
returns text language plpgsql security definer set search_path = public, extensions as $fn$
declare _q record; _name text; _key text; _subject text; _html text;
        _status int; _resp text; _cid uuid := gen_random_uuid(); _tenant uuid := current_tenant();
begin
  select q.client_name, q.client_email, q.quote_number, q.tenant_id into _q
    from public.quotes q where q.id = p_quote_id and q.tenant_id = _tenant;
  if _q.client_email is null or _q.client_email = '' then
    raise warning '_notify_quote_sent [%] falta email cliente quote=% tenant=%', _cid, p_quote_id, _tenant;
    return 'no_email';
  end if;
  select coalesce(nullif(trim(t.display_name),''), t.legal_name, 'NÚCLEO')
    into _name from public.tenants t where t.id = _q.tenant_id;
  select decrypted_secret into _key from vault.decrypted_secrets where name = 'resend_api_key';
  if _key is null then
    raise warning '_notify_quote_sent [%] falta resend_api_key; email no enviado quote=%', _cid, p_quote_id;
    return 'no_key'; end if;
  _subject := _name || ' — Cotización ' || coalesce(_q.quote_number,'');
  _html := public._quote_email_html(p_quote_id, p_token_plain, p_message);
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','5000');
  select status, content into _status, _resp
    from http(('POST','https://api.resend.com/emails',
      array[http_header('Authorization','Bearer '||_key)], 'application/json',
      jsonb_build_object('from', _name || ' <noreply@raisen.agency>',
        'to', _q.client_email, 'subject', _subject, 'html', _html)::text)::http_request);
  if _status is null or _status < 200 or _status >= 300 then
    raise warning '_notify_quote_sent [%] Resend no-2xx status=% body=% quote=%', _cid, _status, _resp, p_quote_id;
    return 'failed'; end if;
  return 'sent';
exception when others then
  raise warning '_notify_quote_sent [%] EXCEPTION sqlstate=% msg=% quote=%', _cid, sqlstate, sqlerrm, p_quote_id;
  return 'failed';
end $fn$;

create function public.send_quote(
  p_quote_id uuid, p_channels text[], p_token_plain text, p_message text)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare _q record; _email text := 'skipped'; _cid uuid := gen_random_uuid();
begin
  if not public.can_access_module('quotes','edit') then raise exception 'No autorizado'; end if;
  select id, status into _q from public.quotes where id = p_quote_id and tenant_id = current_tenant();
  if not found then raise exception 'quote no encontrada o fuera de tenant'; end if;
  if _q.status not in ('draft','sent','viewed') then raise exception 'estado % no admite envío', _q.status; end if;
  if array_length(p_channels,1) is null then raise exception 'sin canales'; end if;
  update public.quotes
     set status = case when status = 'draft' then 'sent' else status end,
         sent_at = now(), sent_channels = p_channels
   where id = p_quote_id;
  if 'email' = any(p_channels) then
    _email := public._notify_quote_sent(p_quote_id, p_token_plain, p_message);
  end if;
  return jsonb_build_object('status','ok','email',_email);
exception when others then
  raise warning 'send_quote [%] sqlstate=% msg=% quote=%', _cid, sqlstate, sqlerrm, p_quote_id;
  raise;
end $fn$;

revoke execute on function public._notify_quote_sent(uuid, text, text) from public, anon, authenticated;
grant execute on function public.send_quote(uuid, text[], text, text) to authenticated;
