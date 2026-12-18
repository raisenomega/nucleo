-- ============================================================================
-- R5.4a · A1.4 + R5.4b: facturación y pago del plan del tenant frente a la PLATAFORMA.
--   Las facturas del plan son Stripe Invoices de la suscripción (no hay tabla local).
--     · platform_list_invoices(): lista las facturas del Customer de plataforma del tenant
--       (número, fecha, total/pagado/balance en centavos, estado, PDF, hosted url).
--     · platform_pay_invoice(id): verifica ownership (la factura es del Customer del tenant) y
--       la paga off_session con la tarjeta predeterminada (POST /invoices/{id}/pay). Devuelve
--       {ok,status}: paid | requires_action (SCA) | already_paid | not_payable | not_found | no_pm | failed.
--   Gate is_ceo_or_above(); ninguna retorna secreto → authenticated OK.
-- ============================================================================
begin;

create or replace function public.platform_list_invoices()
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _tid uuid := public.current_tenant(); _cid text; _sk_name text; _sk text; _resp text; _arr jsonb;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select stripe_customer_id into _cid from public.tenant_subscription where tenant_id = _tid;
  if _cid is null then return '[]'::jsonb; end if;
  select stripe_secret_vault_name into _sk_name from public.platform_stripe_config where id = 1 and stripe_enabled;
  if _sk_name is null then return '[]'::jsonb; end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
  if _sk is null then return '[]'::jsonb; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select content into _resp from http(('GET','https://api.stripe.com/v1/invoices?customer='||_cid||'&limit=24',
    array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', e->>'id', 'number', e->>'number', 'created', (e->>'created')::bigint,
    'total', (e->>'total')::bigint, 'amount_paid', (e->>'amount_paid')::bigint,
    'amount_due', (e->>'amount_remaining')::bigint, 'status', e->>'status',
    'pdf_url', e->>'invoice_pdf', 'hosted_url', e->>'hosted_invoice_url')), '[]'::jsonb) into _arr
  from jsonb_array_elements((_resp::jsonb)->'data') e;
  return _arr;
end $fn$;

create or replace function public.platform_pay_invoice(p_invoice_id text)
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _tid uuid := public.current_tenant(); _cid text; _sk_name text; _sk text; _st int; _resp text; _owner text; _status text;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select stripe_customer_id into _cid from public.tenant_subscription where tenant_id = _tid;
  if _cid is null then return jsonb_build_object('ok', false, 'status', 'no_pm'); end if;
  select stripe_secret_vault_name into _sk_name from public.platform_stripe_config where id = 1 and stripe_enabled;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
  if _sk is null then raise exception 'no_secret'; end if;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','9000');
  select content into _resp from http(('GET','https://api.stripe.com/v1/invoices/'||p_invoice_id,
    array[http_header('Authorization','Bearer '||_sk)],NULL,NULL)::http_request);
  _owner := (_resp::jsonb)->>'customer';
  if _owner is distinct from _cid then return jsonb_build_object('ok', false, 'status', 'not_found'); end if;
  _status := (_resp::jsonb)->>'status';
  if _status = 'paid' then return jsonb_build_object('ok', false, 'status', 'already_paid'); end if;
  if _status <> 'open' then return jsonb_build_object('ok', false, 'status', 'not_payable'); end if;
  select status, content into _st, _resp from http(('POST','https://api.stripe.com/v1/invoices/'||p_invoice_id||'/pay',
    array[http_header('Authorization','Bearer '||_sk)],'application/x-www-form-urlencoded','off_session=true')::http_request);
  if _st = 200 and ((_resp::jsonb)->>'status') = 'paid' then return jsonb_build_object('ok', true, 'status', 'paid'); end if;
  if (_resp::jsonb)#>>'{error,payment_intent,status}' = 'requires_action' then return jsonb_build_object('ok', false, 'status', 'requires_action'); end if;
  return jsonb_build_object('ok', false, 'status', 'failed');
end $fn$;

revoke all on function public.platform_list_invoices() from public, anon;
grant execute on function public.platform_list_invoices() to authenticated;
revoke all on function public.platform_pay_invoice(text) from public, anon;
grant execute on function public.platform_pay_invoice(text) to authenticated;

commit;
