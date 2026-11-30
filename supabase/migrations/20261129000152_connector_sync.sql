-- CONNECTOR HUB · R3c — MOTOR DE INGESTA CRUDA (el respaldo). Baja la empresa de QuickBooks tal cual (JSONB) a
-- connector_import, agrupado por sesión de sync. connector_sync_session = una corrida (con conteos honestos).
-- El Edge (service_role) refresca el token, pagina la Query API y escribe por lote. CEO inicia la sesión.
-- Patrón: el dato REAL se mapeará luego a cada departamento (R3e+); acá solo el snapshot original + respaldo.

begin;

-- Una corrida de sincronización (para la vista "Backup de terceros" y los conteos honestos).
create table if not exists public.connector_sync_session (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  connector_key text not null references public.connector_catalog(key) on delete cascade,
  status text not null default 'running', -- running|done|error
  counts jsonb not null default '{}'::jsonb, -- {Customer: N, Invoice: N, Item: N}
  error text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
alter table public.connector_sync_session enable row level security;
drop policy if exists css_read_own on public.connector_sync_session;
create policy css_read_own on public.connector_sync_session for select using (tenant_id = public.current_tenant());

-- Snapshot crudo por entidad (el respaldo descargable). Idempotente por (tenant, conector, entidad, id externo).
create table if not exists public.connector_import (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  connector_key text not null references public.connector_catalog(key) on delete cascade,
  session_id uuid references public.connector_sync_session(id) on delete set null,
  entity_type text not null,           -- Customer|Invoice|Item|...
  external_id text not null,           -- Id en QuickBooks
  payload jsonb not null,              -- el objeto original tal cual
  imported_at timestamptz not null default now(),
  primary key (tenant_id, connector_key, entity_type, external_id)
);
alter table public.connector_import enable row level security;
drop policy if exists ci_read_own on public.connector_import;
create policy ci_read_own on public.connector_import for select using (tenant_id = public.current_tenant());
create index if not exists ci_by_session on public.connector_import(tenant_id, connector_key, session_id);

-- CEO inicia una sesión de sync (valida que el conector esté activo). Devuelve session_id + tenant para el Edge.
create or replace function public.connector_sync_begin(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _sid uuid;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if not exists (select 1 from public.connector_entitlements where tenant_id=_t and connector_key=p_key and active) then
    raise exception 'Conector no activo' using errcode='42501'; end if;
  insert into public.connector_sync_session(tenant_id, connector_key, status, started_at)
    values(_t, p_key, 'running', now()) returning id into _sid;
  return jsonb_build_object('session_id', _sid, 'tenant_id', _t);
end $function$;
revoke all on function public.connector_sync_begin(text) from public, anon;
grant execute on function public.connector_sync_begin(text) to authenticated;

-- El Edge (service_role) lee el refresh token (Vault) + realm para refrescar y llamar la API.
create or replace function public.connector_oauth_tokens(p_tenant uuid, p_key text)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _realm text; _refresh text; _rv text := 'conn_' || p_tenant || '_' || p_key || '_refresh';
begin
  select realm_id into _realm from public.connector_oauth
    where tenant_id=p_tenant and connector_key=p_key and status='connected';
  if _realm is null then return jsonb_build_object('found', false); end if;
  select decrypted_secret into _refresh from vault.decrypted_secrets where name=_rv;
  return jsonb_build_object('found', true, 'realm', _realm, 'refresh', coalesce(_refresh, ''));
end $function$;
revoke all on function public.connector_oauth_tokens(uuid, text) from public, authenticated, anon;
grant execute on function public.connector_oauth_tokens(uuid, text) to service_role;

-- El Edge (service_role) guarda un lote del snapshot crudo (upsert idempotente). Devuelve filas escritas.
create or replace function public.connector_import_batch(p_tenant uuid, p_key text, p_session uuid, p_entity text, p_rows jsonb)
 returns int language plpgsql security definer set search_path to 'public' as $function$
declare _n int;
begin
  insert into public.connector_import(tenant_id, connector_key, session_id, entity_type, external_id, payload, imported_at)
  select p_tenant, p_key, p_session, p_entity, (r->>'external_id'), (r->'payload'), now()
  from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) r
  where coalesce(r->>'external_id','') <> ''
  on conflict (tenant_id, connector_key, entity_type, external_id)
    do update set payload=excluded.payload, session_id=excluded.session_id, imported_at=now();
  get diagnostics _n = row_count;
  return _n;
end $function$;
revoke all on function public.connector_import_batch(uuid, text, uuid, text, jsonb) from public, authenticated, anon;
grant execute on function public.connector_import_batch(uuid, text, uuid, text, jsonb) to service_role;

-- El Edge (service_role) cierra la sesión con el estado + conteos.
create or replace function public.connector_sync_finish(p_session uuid, p_status text, p_counts jsonb, p_error text)
 returns void language plpgsql security definer set search_path to 'public' as $function$
begin
  update public.connector_sync_session set status=p_status, counts=coalesce(p_counts, '{}'::jsonb),
    error=nullif(p_error, ''), finished_at=now() where id=p_session;
end $function$;
revoke all on function public.connector_sync_finish(uuid, text, jsonb, text) from public, authenticated, anon;
grant execute on function public.connector_sync_finish(uuid, text, jsonb, text) to service_role;

-- La UI lee la última sesión del tenant (para mostrar "última sync" + conteos).
create or replace function public.connector_sync_latest(p_key text)
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select to_jsonb(s) from (
    select status, counts, error, started_at, finished_at
    from public.connector_sync_session
    where tenant_id = public.current_tenant() and connector_key = p_key
    order by started_at desc limit 1) s;
$function$;
revoke all on function public.connector_sync_latest(text) from public, anon;
grant execute on function public.connector_sync_latest(text) to authenticated;

commit;
