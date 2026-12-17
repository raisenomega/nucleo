-- ============================================================================
-- R5.1a · CONECTOR STRIPE DE PLATAFORMA (superadmin) — espejo del molde tenant
--   (tenant_payment_config, migr ..315) pero a nivel PLATAFORMA: una sola cuenta
--   Stripe (dev@nucleo) que le cobra a los tenants sus planes/precios/add-ons.
--   Secret key + webhook en VAULT (nunca plaintext). http ext → GET /v1/account
--   para validar. Reusa el helper public._vault_upsert (ya existe). Tabla de 1 fila
--   (id=1), global-por-diseño (no lleva tenant_id) → va al allowlist cat.8.
--   RLS default-deny; acceso solo vía RPCs definer (superadmin) / service_role.
-- ============================================================================
begin;

create table if not exists public.platform_stripe_config (
  id int primary key default 1 check (id = 1),
  stripe_enabled boolean not null default false,
  stripe_publishable_key text,
  stripe_secret_vault_name text,     -- referencia al secret en Vault (no el secret)
  stripe_webhook_vault_name text,
  stripe_account_id text,
  stripe_test_mode boolean default true,
  stripe_last_validated_at timestamptz,
  stripe_validation_error text,
  updated_at timestamptz default now()
);
alter table public.platform_stripe_config enable row level security;
revoke all on public.platform_stripe_config from anon, authenticated;
-- sin policy para authenticated → default-deny: la tabla solo se toca vía RPCs definer.

-- ── save (superadmin) — secret+webhook a Vault, pk en claro (no es secreto) ──
create or replace function public.save_platform_stripe_credentials(p_publishable_key text, p_secret_key text, p_webhook_secret text default null)
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _sk_name text := 'platform_stripe_sk'; _wh_name text; _test boolean;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  if coalesce(p_publishable_key,'') !~ '^pk_(test|live)_' then return jsonb_build_object('saved',false,'error','Publishable key inválida (pk_test_ o pk_live_)'); end if;
  if coalesce(p_secret_key,'') !~ '^(sk|rk)_(test|live)_' then return jsonb_build_object('saved',false,'error','Secret key inválida (sk_test_ o sk_live_)'); end if;
  _test := p_publishable_key like 'pk_test_%';
  perform public._vault_upsert(_sk_name, p_secret_key);
  if coalesce(trim(p_webhook_secret),'') <> '' then _wh_name := 'platform_stripe_whsec'; perform public._vault_upsert(_wh_name, p_webhook_secret); end if;
  insert into public.platform_stripe_config (id, stripe_publishable_key, stripe_secret_vault_name, stripe_webhook_vault_name, stripe_test_mode)
    values (1, p_publishable_key, _sk_name, _wh_name, _test)
  on conflict (id) do update set stripe_publishable_key = excluded.stripe_publishable_key,
    stripe_secret_vault_name = excluded.stripe_secret_vault_name,
    stripe_webhook_vault_name = coalesce(excluded.stripe_webhook_vault_name, public.platform_stripe_config.stripe_webhook_vault_name),
    stripe_test_mode = excluded.stripe_test_mode, stripe_validation_error = null, updated_at = now();
  return jsonb_build_object('saved', true);
end $fn$;
revoke all on function public.save_platform_stripe_credentials(text,text,text) from public, anon;
grant execute on function public.save_platform_stripe_credentials(text,text,text) to authenticated;

-- ── get (superadmin) — estado para la UI, SIN exponer secretos ──
create or replace function public.get_platform_stripe_config()
 returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
declare _c record;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  select * into _c from public.platform_stripe_config where id = 1;
  if _c.id is null then return jsonb_build_object('configured', false); end if;
  return jsonb_build_object('configured', true, 'stripeEnabled', _c.stripe_enabled,
    'publishableKey', _c.stripe_publishable_key, 'accountId', _c.stripe_account_id, 'testMode', _c.stripe_test_mode,
    'lastValidatedAt', _c.stripe_last_validated_at, 'validationError', _c.stripe_validation_error,
    'hasSecret', _c.stripe_secret_vault_name is not null, 'hasWebhook', _c.stripe_webhook_vault_name is not null);
end $fn$;
revoke all on function public.get_platform_stripe_config() from public, anon;
grant execute on function public.get_platform_stripe_config() to authenticated;

-- ── validate (superadmin) — GET /v1/account con la secret de Vault ──
create or replace function public.validate_platform_stripe_credentials()
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _name text; _sk text; _st int; _resp text; _acct text; _err text;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  select stripe_secret_vault_name into _name from public.platform_stripe_config where id = 1;
  if _name is null then return jsonb_build_object('valid', false, 'error', 'No hay credenciales guardadas'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _name limit 1;
  if _sk is null then return jsonb_build_object('valid', false, 'error', 'Secret no encontrada en Vault'); end if;
  begin
    perform http_set_curlopt('CURLOPT_TIMEOUT_MS', '8000');
    select status, content into _st, _resp from http(('GET', 'https://api.stripe.com/v1/account',
      array[http_header('Authorization', 'Bearer '||_sk)], null, null)::http_request);
  exception when others then
    update public.platform_stripe_config set stripe_validation_error = left(sqlerrm,300), stripe_enabled = false, updated_at = now() where id = 1;
    return jsonb_build_object('valid', false, 'error', sqlerrm);
  end;
  if _st = 200 then
    _acct := (_resp::jsonb)->>'id';
    update public.platform_stripe_config set stripe_account_id = _acct, stripe_last_validated_at = now(),
      stripe_validation_error = null, stripe_enabled = true, updated_at = now() where id = 1;
    return jsonb_build_object('valid', true, 'account_id', _acct);
  else
    _err := coalesce(nullif((_resp::jsonb)->'error'->>'message',''), 'HTTP '||coalesce(_st,0)::text);
    update public.platform_stripe_config set stripe_validation_error = _err, stripe_enabled = false, updated_at = now() where id = 1;
    return jsonb_build_object('valid', false, 'error', _err);
  end if;
end $fn$;
revoke all on function public.validate_platform_stripe_credentials() from public, anon;
grant execute on function public.validate_platform_stripe_credentials() to authenticated;

-- ── creds (service_role) — el Edge de checkout (R5.1) y webhook (R5.2) leen aquí ──
create or replace function public.platform_stripe_creds()
 returns jsonb language plpgsql stable security definer set search_path to 'public','vault','extensions'
as $fn$
declare _sk_name text; _wh_name text; _sk text; _wh text;
begin
  select stripe_secret_vault_name, stripe_webhook_vault_name into _sk_name, _wh_name from public.platform_stripe_config where id = 1;
  if _sk_name is not null then select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1; end if;
  if _wh_name is not null then select decrypted_secret into _wh from vault.decrypted_secrets where name = _wh_name limit 1; end if;
  return jsonb_build_object('secret_key', coalesce(_sk,''), 'webhook_secret', coalesce(_wh,''));
end $fn$;
revoke all on function public.platform_stripe_creds() from public, authenticated, anon;
grant execute on function public.platform_stripe_creds() to service_role;

commit;
