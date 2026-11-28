-- ============================================================================
-- G8-4/5 · ESCAPE HTML EN EMAILS (FORTRESS) — FIX DE RAÍZ (solo-BD). Idempotente.
--
-- Verificado objeto-vivo en prod (read-only, 2026-11-28):
--   G8-4 _notify_lead_created: interpola contact_name/email/phone/notes del formulario
--        PÚBLICO de leads sin escapar en el HTML del email al CEO → inyección HTML.
--   G8-5 _appointment_email_html: ya escapa la mayoría con _html_escape; quedan dos huecos
--        (auto-controlados por el tenant): logo_url (raw en src="...") y accent (_acc, en style).
--
-- RAÍZ: _html_escape() en todo dato interpolado. En _appointment_email_html, escapar _acc UNA vez
--   en su declaración cubre sus ~6 usos. Cuerpos byte-idénticos al objeto-vivo salvo esos escapes.
-- ============================================================================

create or replace function public._notify_lead_created(_lead_id uuid)
 returns void language plpgsql security definer set search_path to 'public', 'extensions'
as $function$
declare _l record; _key text; _to text; _name text; _status int; _resp text;
begin
  select l.* into _l from public.leads l where l.id = _lead_id;
  select coalesce(nullif(trim(t.display_name),''), t.legal_name, 'NÚCLEO') into _name from public.tenants t where t.id=_l.tenant_id;
  select pr.email into _to from public.user_roles ur join public.profiles pr on pr.id=ur.user_id
    where ur.tenant_id=_l.tenant_id and ur.role in ('ceo','superadmin') order by ur.role limit 1;
  select decrypted_secret into _key from vault.decrypted_secrets where name='resend_api_key';
  if _to is null or _key is null then raise warning 'notify_lead: falta email/key lead=%', _lead_id; return; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','5000');
  select status, content into _status, _resp from http(('POST','https://api.resend.com/emails',
    array[http_header('Authorization','Bearer '||_key)], 'application/json',
    jsonb_build_object('from', _name||' <noreply@raisen.agency>', 'to', _to,
      'subject', 'Nuevo lead web: '||_l.contact_name,
      'html', '<p>Nuevo lead desde tu web.</p><p><b>'||public._html_escape(_l.contact_name)||'</b><br>'
        ||public._html_escape(coalesce(_l.email,''))||' · '||public._html_escape(coalesce(_l.phone,''))
        ||'</p><p>'||public._html_escape(coalesce(_l.notes,''))||'</p>')::text)::http_request);
  if _status is null or _status<200 or _status>=300 then raise warning 'notify_lead Resend no-2xx=% lead=%', _status, _lead_id; end if;
end $function$;

create or replace function public._appointment_email_html(_ctx jsonb, p_kind text, p_prev timestamp with time zone)
 returns text language plpgsql stable set search_path to 'public'
as $function$
declare
  _acc text := public._html_escape(_ctx->>'accent'); _name text := public._html_escape(_ctx->>'brand_name'); _tz text := _ctx->>'tz';
  _svc text := public._html_escape(_ctx->>'service_name');
  _when text := public._fmt_dt_es((_ctx->>'starts_at')::timestamptz, _tz);
  _dur int := round(extract(epoch from ((_ctx->>'ends_at')::timestamptz - (_ctx->>'starts_at')::timestamptz))/60)::int;
  _link text := _ctx->>'meeting_link'; _notes text := _ctx->>'notes';
  _intro text; _closing text; _btn text := ''; _prev text := ''; _notesrow text := ''; _contact text := '';
begin
  if p_kind = 'confirmation' then _intro := 'Tu cita está confirmada:'; _closing := 'Si necesitás modificar o cancelar, contactanos:';
  elsif p_kind = 'reminder' then _intro := 'Te recordamos tu cita para mañana:'; _closing := '¡Nos vemos entonces!';
  else _intro := 'Tu cita fue reprogramada.'; _closing := 'Cualquier pregunta, contactanos.'; end if;
  if p_kind = 'reschedule' and p_prev is not null then
    _prev := '<tr><td style="padding:4px 0;font-size:14px;color:#9ca3af"><span style="text-decoration:line-through">Antes: '
      || public._fmt_dt_es(p_prev,_tz) || '</span></td></tr>'; end if;
  if _link <> '' then _btn := '<tr><td style="padding:14px 0 2px"><a href="' || public._html_escape(_link)
    || '" style="background:' || _acc || ';color:#ffffff;text-decoration:none;padding:11px 22px;border-radius:8px;font-weight:bold;display:inline-block">Unirse a la reunión</a></td></tr>'; end if;
  if _notes <> '' then _notesrow := '<tr><td style="padding:4px 0;font-size:13px;color:#6b7280">'
    || public._html_escape(_notes) || '</td></tr>'; end if;
  _contact := coalesce(nullif(_ctx->>'c_email','') , '');
  _contact := _name
    || (case when _ctx->>'c_email' <> '' then '<br>' || public._html_escape(_ctx->>'c_email') else '' end)
    || (case when _ctx->>'c_phone' <> '' then ' · ' || public._html_escape(_ctx->>'c_phone') else '' end)
    || (case when _ctx->>'c_address' <> '' then '<br>' || public._html_escape(_ctx->>'c_address') else '' end);
  return '<div style="max-width:600px;margin:0 auto;font-family:Arial,Helvetica,sans-serif;color:#111827">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:24px 0;text-align:center;border-bottom:3px solid ' || _acc || '">'
    || (case when _ctx->>'logo_url' <> '' then '<img src="' || public._html_escape(_ctx->>'logo_url') || '" alt="' || _name || '" style="max-height:46px">'
        else '<span style="font-size:22px;font-weight:bold">' || _name || '</span>' end)
    || '</td></tr></table>'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:24px 6px">'
    || '<p style="font-size:16px;margin:0 0 8px">Hola ' || public._html_escape(_ctx->>'client_name') || ',</p>'
    || '<p style="font-size:15px;color:#374151;margin:0 0 4px">' || _intro || '</p>'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin:14px 0"><tr><td style="padding:16px"><table role="presentation" width="100%">'
    || _prev
    || '<tr><td style="padding:4px 0;font-size:16px;font-weight:bold">' || _svc || '</td></tr>'
    || '<tr><td style="padding:4px 0;font-size:15px;font-weight:bold;color:' || _acc || '">' || _when || '</td></tr>'
    || '<tr><td style="padding:4px 0;font-size:13px;color:#6b7280">Duración: ' || _dur || ' min</td></tr>'
    || _notesrow || _btn
    || '</table></td></tr></table>'
    || '<p style="font-size:14px;color:#374151;margin:8px 0 0">' || _closing || '</p>'
    || '</td></tr></table>'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:16px 6px;border-top:1px solid #e5e7eb;font-size:12px;color:#9ca3af;text-align:center">'
    || _contact || '</td></tr></table></div>';
end $function$;

-- VERIFICACIÓN (tras aplicar):
--   select (position('_html_escape(_l.contact_name' in pg_get_functiondef('public._notify_lead_created'::regproc))>0) as lead_ok,
--          (position('_html_escape(_ctx->>''logo_url''' in pg_get_functiondef('public._appointment_email_html'::regproc))>0) as appt_logo_ok;
--   -- esperado: lead_ok=true, appt_logo_ok=true
