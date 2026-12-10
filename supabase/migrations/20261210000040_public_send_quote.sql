-- FEATURE · Agente Web — G.2: auto-envío de cotización por EMAIL en modo autónomo (canal anónimo).
-- SSOT: docs-nucleo/01-agente-chat-cotizacion-envio.md (§6, G.2).
--
-- Variante pública/service-role de create_quote_approval_token + send_quote + _notify_quote_sent (migr 122),
-- que son authenticated/current_tenant() → inservibles para el canal anónimo. Esta recibe el tenant EXPLÍCITO
-- (patrón _public_create_quote / log_ai_usage_for) y NO se otorga a anon/authenticated: solo el Edge la llama.
-- REUSA `_quote_email_html` (DEFINER, tenant-agnóstico: deriva del quote) → mismo correo que el envío manual.
-- Acuña token (invalida vivos previos), marca la cotización 'sent' + sent_channels, y manda el email (Resend/vault).
create or replace function public._public_send_quote(_tenant_id uuid, _quote_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare _q record; _name text; _key text; _token text; _expires timestamptz; _site text;
        _approval text; _subject text; _html text; _status int; _cid uuid := gen_random_uuid();
begin
  if _tenant_id is null then return jsonb_build_object('status','error','code','no_tenant'); end if;
  select id, status, client_name, client_email, quote_number into _q
    from public.quotes where id = _quote_id and tenant_id = _tenant_id;
  if not found then return jsonb_build_object('status','error','code','not_found'); end if;
  if _q.status not in ('draft','sent','viewed') then return jsonb_build_object('status','error','code','bad_status'); end if;
  if coalesce(_q.client_email,'') = '' then return jsonb_build_object('status','error','code','no_email'); end if;

  -- Token: invalida tokens vivos previos de esta cotización, acuña uno nuevo (hash en DB), 30 días.
  update public.quote_approvals set expires_at = now()
   where quote_id = _quote_id and response is null and expires_at > now();
  _token := encode(extensions.gen_random_bytes(24), 'hex');
  _expires := now() + interval '30 days';
  insert into public.quote_approvals(quote_id, tenant_id, token_hash, expires_at)
    values (_quote_id, _tenant_id, encode(extensions.digest(_token,'sha256'),'hex'), _expires);
  select coalesce(nullif(trim(t.primary_domain),''), 'https://nucleo-blush.vercel.app')
    into _site from public.tenants t where t.id = _tenant_id;
  _approval := _site || '/aprobar/' || _token;

  -- Marca enviada (atómica): draft → sent; canal email.
  update public.quotes
     set status = case when status = 'draft' then 'sent' else status end,
         sent_at = now(), sent_channels = array['email']
   where id = _quote_id;

  -- Email (Resend) reusando el HTML del envío manual. Sin key de Resend → igual devolvemos el link (fail-safe).
  select coalesce(nullif(trim(t.display_name),''), t.legal_name, 'NÚCLEO') into _name
    from public.tenants t where t.id = _tenant_id;
  select decrypted_secret into _key from vault.decrypted_secrets where name = 'resend_api_key';
  if _key is null then
    raise warning '_public_send_quote [%] falta resend_api_key quote=%', _cid, _quote_id;
    return jsonb_build_object('status','ok','approval_url',_approval,'email','no_key'); end if;
  _subject := _name || ' — Cotización ' || coalesce(_q.quote_number,'');
  _html := public._quote_email_html(_quote_id, _token, '');
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','5000');
  select status into _status from http(('POST','https://api.resend.com/emails',
    array[http_header('Authorization','Bearer '||_key)], 'application/json',
    jsonb_build_object('from', _name || ' <noreply@raisen.agency>',
      'to', _q.client_email, 'subject', _subject, 'html', _html)::text)::http_request);
  return jsonb_build_object('status','ok','approval_url',_approval,
    'email', case when _status between 200 and 299 then 'sent' else 'failed' end);
exception when others then
  raise warning '_public_send_quote [%] sqlstate=% msg=% quote=%', _cid, sqlstate, sqlerrm, _quote_id;
  return jsonb_build_object('status','error','code','exception');
end $fn$;
revoke all on function public._public_send_quote(uuid, uuid) from public, anon, authenticated;
grant execute on function public._public_send_quote(uuid, uuid) to service_role;
