-- APR-UX-1b — Email de cotización con plantilla branded (hereda cada tenant):
--   header con LOGO (o nombre) + línea del COLOR del tenant · tarjeta con TABLA de ítems + TOTAL ·
--   botón "Ver y responder cotización" en el color del tenant. Reemplaza el email plano (solo botón verde).
-- CREATE OR REPLACE (misma firma): conserva grants; _notify_quote_sent / send_quote lo siguen llamando igual.
begin;

create or replace function public._quote_email_html(p_quote_id uuid, p_token_plain text, p_message text)
returns text language plpgsql security definer set search_path = public as $fn$
declare _q record; _name text; _site text; _approval text; _logo text; _color text; _rows text; _msg text;
begin
  select q.quote_number, q.tenant_id, q.client_name, q.items, q.total
    into _q from public.quotes q where q.id = p_quote_id;
  select coalesce(nullif(trim(t.display_name),''), t.legal_name, 'NÚCLEO'),
         'https://' || coalesce(nullif(trim(t.primary_domain),''), 'nucleoraisen.com'),
         coalesce(th.logo_url,''), coalesce(nullif(trim(th.primary_color),''), '#111827')
    into _name, _site, _logo, _color
    from public.tenants t left join public.tenant_themes th on th.tenant_id = t.id
    where t.id = _q.tenant_id;
  _approval := _site || '/aprobar/' || p_token_plain;

  -- filas de ítems (descripción ×cantidad → importe de línea)
  select coalesce(string_agg(
    '<tr><td style="padding:7px 0;font-size:14px;border-top:1px solid #eee;color:#374151">'
      || public._html_escape(coalesce(it->>'description','')) || ' &times;' || public._html_escape(coalesce(it->>'quantity','1'))
    || '</td><td style="padding:7px 0;font-size:14px;border-top:1px solid #eee;text-align:right;white-space:nowrap;color:#374151">$'
      || to_char(coalesce((it->>'line_total')::numeric,0),'FM999999990.00') || '</td></tr>', ''), '')
    into _rows from jsonb_array_elements(coalesce(_q.items,'[]'::jsonb)) it;

  _msg := case when coalesce(trim(p_message),'') <> '' then
    '<p style="font-size:15px;color:#374151;margin:0 0 12px">' || public._html_escape(p_message) || '</p>' else '' end;

  return '<div style="max-width:600px;margin:0 auto;font-family:Arial,Helvetica,sans-serif;color:#111827">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:22px 0;text-align:center;border-bottom:3px solid ' || _color || '">'
    || (case when _logo <> '' then '<img src="' || _logo || '" alt="' || public._html_escape(_name) || '" style="max-height:46px">'
         else '<span style="font-size:22px;font-weight:bold">' || public._html_escape(_name) || '</span>' end)
    || '</td></tr></table>'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:24px 6px">'
    || '<p style="font-size:16px;margin:0 0 8px">Hola ' || public._html_escape(coalesce(_q.client_name,'')) || ',</p>'
    || _msg
    || '<p style="font-size:15px;color:#374151;margin:0 0 4px">Te compartimos tu cotización <strong>'
       || public._html_escape(coalesce(_q.quote_number,'')) || '</strong>:</p>'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;margin:14px 0"><tr><td style="padding:16px 18px">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' || coalesce(_rows,'')
    || '<tr><td style="padding:10px 0 2px;font-size:16px;font-weight:bold;border-top:2px solid ' || _color || '">Total</td>'
       || '<td style="padding:10px 0 2px;font-size:16px;font-weight:bold;text-align:right;border-top:2px solid ' || _color || '">$'
       || to_char(coalesce(_q.total,0),'FM999999990.00') || '</td></tr>'
    || '</table></td></tr></table>'
    || '<p style="text-align:center;margin:26px 0"><a href="' || public._html_escape(_approval)
       || '" style="background:' || _color || ';color:#ffffff;text-decoration:none;padding:13px 30px;border-radius:8px;font-weight:bold;display:inline-block">Ver y responder cotización</a></p>'
    || '</td></tr></table>'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:16px 6px;border-top:1px solid #e5e7eb;font-size:12px;color:#9ca3af;text-align:center">Enviado por '
       || public._html_escape(_name) || '.</td></tr></table></div>';
end $fn$;

commit;
