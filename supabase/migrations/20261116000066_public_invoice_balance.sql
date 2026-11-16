-- Factura pública honesta: get_public_invoice ahora devuelve amount_paid + balance.
-- Antes solo retornaba subtotal/tax/total/status → el documento que le llega al cliente
-- (link /factura/{token} + PDF) mostraba el monto FULL aunque hubiera un abono registrado.
-- Aditiva: agrega 2 campos al jsonb 'invoice'; el resto del contrato queda idéntico.
create or replace function public.get_public_invoice(p_token text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
declare _q record; _hash text;
begin
  _hash := encode(digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if public._public_rate_hit(_hash) > 30 then return jsonb_build_object('status', 'rate_limited'); end if;
  select i.invoice_number, i.client_name, i.phone, i.email, i.items, i.subtotal, i.tax, i.total, i.status, i.due_date, i.created_at, i.pdf_url,
         i.amount_paid, i.balance,
         t.display_name, t.legal_name, t.contact_phone, th.primary_color, th.accent_color, th.logo_url
    into _q from public.invoices i
    join public.tenants t on t.id = i.tenant_id
    left join public.tenant_themes th on th.tenant_id = i.tenant_id
    where i.public_token = p_token;
  if not found then return jsonb_build_object('status', 'not_found'); end if;
  return jsonb_build_object('status', 'valid',
    'invoice', jsonb_build_object('invoice_number', _q.invoice_number, 'client_name', _q.client_name, 'phone', _q.phone, 'email', _q.email,
      'items', _q.items, 'subtotal', _q.subtotal, 'tax', _q.tax, 'total', _q.total, 'status', _q.status, 'due_date', _q.due_date, 'created_at', _q.created_at,
      'amount_paid', coalesce(_q.amount_paid, 0), 'balance', coalesce(_q.balance, _q.total)),
    'tenant', jsonb_build_object('display_name', _q.display_name, 'legal_name', _q.legal_name, 'contact_phone', _q.contact_phone,
      'primary_color', coalesce(_q.primary_color, '#1a1a2e'), 'accent_color', coalesce(_q.accent_color, '#4a4a6a'), 'logo_url', _q.logo_url),
    'pdf_url', _q.pdf_url);
end $function$;
