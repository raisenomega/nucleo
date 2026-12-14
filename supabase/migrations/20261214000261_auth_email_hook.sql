-- 20261214000261_auth_email_hook.sql
-- R2a (cruce de identidad en correos de Auth): soporte para el Send Email Hook.
-- El Edge auth-email-hook (service role) manda los correos de Auth por Resend con la marca del tenant
-- resuelta por el EMAIL del destinatario (white-label duro), o neutra de plataforma si no hay tenant.
-- Dos RPC definer SOLO service_role (calco de get_stripe_secrets_for_webhook):
--   (1) auth_email_brand(email) -> {tenant_id,name,logo_url} resuelto por allowed_emails (el invitado).
--   (2) get_auth_email_secrets() -> {resend_key, hook_secret} desde Vault.
-- NO tocan RLS de nadie ni exponen datos a authenticated/anon.

create or replace function public.auth_email_brand(p_email text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select jsonb_build_object(
        'tenant_id', t.id,
        'name', coalesce(nullif(trim(t.display_name), ''), t.legal_name),
        'logo_url', th.logo_url)
       from public.allowed_emails ae
       join public.tenants t on t.id = ae.tenant_id
       left join public.tenant_themes th on th.tenant_id = t.id
      where ae.email = lower(trim(p_email))
      order by ae.created_at desc
      limit 1),
    jsonb_build_object('tenant_id', null, 'name', null, 'logo_url', null));
$$;
revoke execute on function public.auth_email_brand(text) from public, anon, authenticated;
grant execute on function public.auth_email_brand(text) to service_role;

create or replace function public.get_auth_email_secrets()
returns jsonb
language sql
stable
security definer
set search_path = public, vault
as $$
  select jsonb_build_object(
    'resend_key', (select decrypted_secret from vault.decrypted_secrets where name = 'resend_api_key'),
    'hook_secret', (select decrypted_secret from vault.decrypted_secrets where name = 'auth_email_hook_secret'));
$$;
revoke execute on function public.get_auth_email_secrets() from public, anon, authenticated;
grant execute on function public.get_auth_email_secrets() to service_role;
