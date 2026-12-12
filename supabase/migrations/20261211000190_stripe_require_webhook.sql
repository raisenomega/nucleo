-- STRIPE-GLOBAL R6a — Gate de webhook (plataforma, tenant-agnóstico). SSOT: docs-nucleo/STRIPE-GLOBAL-NUCLEO.md (R6a).
-- El dueño aplica.
--
-- CLASE DE ERROR (H4): validate_stripe_credentials marcaba stripe_enabled=true con solo validar la secret key
-- contra Stripe (GET /v1/account) — NUNCA exigía webhook secret. Un tenant podía quedar "conectado/verde" sin whsec,
-- y entonces los webhooks fallan la firma -> los pagos NUNCA se confirman (la clase del incidente de los $25).
--
-- FIX: antes de habilitar (stripe_enabled=true), exigir que exista webhook secret en Vault. Sin él: valid=false,
-- stripe_enabled=false y motivo claro. "Conectado" se vuelve IMPOSIBLE sin webhook, en cualquier tenant.
-- CREATE OR REPLACE preserva los grants existentes (no reintroduce EXECUTE a anon).

create or replace function public.validate_stripe_credentials()
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $function$
declare _t uuid := current_tenant(); _name text; _sk text; _st int; _resp text; _acct text; _err text; _wh text;
begin
  if not is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select stripe_secret_vault_name into _name from public.tenant_payment_config where tenant_id = _t;
  if _name is null then return jsonb_build_object('valid', false, 'error', 'No hay credenciales guardadas'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _name limit 1;
  if _sk is null then return jsonb_build_object('valid', false, 'error', 'Secret no encontrada en Vault'); end if;
  begin
    perform http_set_curlopt('CURLOPT_TIMEOUT_MS', '8000');
    select status, content into _st, _resp from http(('GET', 'https://api.stripe.com/v1/account',
      array[http_header('Authorization', 'Bearer '||_sk)], null, null)::http_request);
  exception when others then
    update public.tenant_payment_config set stripe_validation_error = left(sqlerrm,300), stripe_enabled = false, updated_at = now() where tenant_id = _t;
    return jsonb_build_object('valid', false, 'error', sqlerrm);
  end;
  if _st = 200 then
    _acct := (_resp::jsonb)->>'id';
    -- GATE R6a: sin webhook secret en Vault, NO se habilita (si no, los pagos no se confirman).
    select stripe_webhook_vault_name into _wh from public.tenant_payment_config where tenant_id = _t;
    if _wh is null or not exists (select 1 from vault.decrypted_secrets where name = _wh) then
      update public.tenant_payment_config set stripe_account_id = _acct, stripe_last_validated_at = now(),
        stripe_validation_error = 'Falta el webhook secret (whsec_...): sin el, Stripe no puede confirmar los pagos',
        stripe_enabled = false, updated_at = now() where tenant_id = _t;
      return jsonb_build_object('valid', false, 'account_id', _acct,
        'error', 'Clave valida, pero falta el webhook secret (whsec_...). Configuralo para poder cobrar: sin el, Stripe no puede confirmar los pagos.');
    end if;
    update public.tenant_payment_config set stripe_account_id = _acct, stripe_last_validated_at = now(),
      stripe_validation_error = null, stripe_enabled = true, updated_at = now() where tenant_id = _t;
    return jsonb_build_object('valid', true, 'account_id', _acct);
  else
    _err := coalesce(nullif((_resp::jsonb)->'error'->>'message',''), 'HTTP '||coalesce(_st,0)::text);
    update public.tenant_payment_config set stripe_validation_error = _err, stripe_enabled = false, updated_at = now() where tenant_id = _t;
    return jsonb_build_object('valid', false, 'error', _err);
  end if;
end $function$;
