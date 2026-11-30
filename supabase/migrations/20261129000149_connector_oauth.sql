-- CONNECTOR HUB · R3a — OAuth de conectores (QuickBooks/Zoho). Guarda la conexión OAuth por-tenant:
-- client_id (no secreto) + client_secret y tokens en VAULT (ref), realm_id, estado del handshake.
-- Patrón espejo de BYOK (_vault_upsert + lectura service_role). CEO inicia; el Edge (service_role) completa.

begin;

create table if not exists public.connector_oauth (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  connector_key text not null references public.connector_catalog(key) on delete cascade,
  client_id text,                 -- público (viaja en la URL de autorización)
  client_secret_vault text,       -- ref en vault.secrets
  access_vault text, refresh_vault text,  -- refs de tokens en vault
  realm_id text,                  -- id de la compañía (QuickBooks)
  state text,                     -- nonce del handshake (anti-CSRF)
  return_url text,                -- a dónde volver tras conectar
  expires_at timestamptz,
  status text not null default 'disconnected', -- disconnected|pending|connected|error
  updated_at timestamptz not null default now(),
  primary key (tenant_id, connector_key)
);
alter table public.connector_oauth enable row level security;
drop policy if exists co_read_own on public.connector_oauth;
create policy co_read_own on public.connector_oauth for select using (tenant_id = public.current_tenant());

-- CEO inicia el handshake: guarda client_id + client_secret (vault) + state + return_url, estado 'pending'.
create or replace function public.connector_oauth_start(p_key text, p_client_id text, p_client_secret text, p_state text, p_return_url text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _sv text := 'conn_' || current_tenant() || '_' || p_key || '_secret';
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if coalesce(p_client_secret,'') <> '' then perform public._vault_upsert(_sv, p_client_secret); end if;
  insert into public.connector_oauth(tenant_id, connector_key, client_id, client_secret_vault, state, return_url, status, updated_at)
    values(_t, p_key, p_client_id, _sv, p_state, p_return_url, 'pending', now())
  on conflict (tenant_id, connector_key) do update set client_id=excluded.client_id,
    client_secret_vault=excluded.client_secret_vault, state=excluded.state, return_url=excluded.return_url,
    status='pending', updated_at=now();
  return jsonb_build_object('ok', true);
end $function$;
revoke all on function public.connector_oauth_start(text, text, text, text, text) from public, anon;
grant execute on function public.connector_oauth_start(text, text, text, text, text) to authenticated;

-- El Edge (service_role) lee la fila pendiente por state para hacer el intercambio del código.
create or replace function public.connector_oauth_pending(p_state text)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _r record;
begin
  select o.tenant_id, o.connector_key, o.client_id, o.return_url,
    (select decrypted_secret from vault.decrypted_secrets where name = o.client_secret_vault) as client_secret
  into _r from public.connector_oauth o where o.state = p_state and o.status = 'pending' limit 1;
  if _r.tenant_id is null then return jsonb_build_object('found', false); end if;
  return jsonb_build_object('found', true, 'tenant_id', _r.tenant_id, 'connector_key', _r.connector_key,
    'client_id', _r.client_id, 'client_secret', _r.client_secret, 'return_url', _r.return_url);
end $function$;
revoke all on function public.connector_oauth_pending(text) from public, authenticated, anon;
grant execute on function public.connector_oauth_pending(text) to service_role;

-- El Edge (service_role) guarda los tokens (en vault) + realm + estado 'connected'.
create or replace function public.connector_oauth_connected(p_tenant_id uuid, p_key text, p_realm text, p_access text, p_refresh text, p_expires timestamptz)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _av text := 'conn_' || p_tenant_id || '_' || p_key || '_access';
        _rv text := 'conn_' || p_tenant_id || '_' || p_key || '_refresh';
begin
  perform public._vault_upsert(_av, p_access);
  perform public._vault_upsert(_rv, p_refresh);
  update public.connector_oauth set access_vault=_av, refresh_vault=_rv, realm_id=p_realm,
    expires_at=p_expires, status='connected', state=null, updated_at=now()
  where tenant_id=p_tenant_id and connector_key=p_key;
  insert into public.connector_entitlements(tenant_id, connector_key, active, updated_at)
    values(p_tenant_id, p_key, true, now())
  on conflict (tenant_id, connector_key) do update set active=true, updated_at=now();
  return jsonb_build_object('ok', true);
end $function$;
revoke all on function public.connector_oauth_connected(uuid, text, text, text, text, timestamptz) from public, authenticated, anon;
grant execute on function public.connector_oauth_connected(uuid, text, text, text, text, timestamptz) to service_role;

-- QuickBooks pasa de 'soon' a 'beta' (ya tiene panel de conexión; sale del grid "próximamente").
update public.connector_catalog set status='beta', updated_at=now() where key='quickbooks';

commit;
