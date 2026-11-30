-- CONNECTOR HUB · robustez — LLAVES DE LA APP DE PLATAFORMA por UI (superadmin), guardadas en Vault y leídas por el
-- Edge con FALLBACK a los secretos de entorno. Una rotación de llaves de Supabase borró QB_CLIENT_ID/SECRET del Edge
-- y rompió conectar/sincronizar; con esto el dueño las carga UNA vez por UI y quedan persistentes (no se pierden).
-- Global (una app por conector) → columnas en connector_catalog (tabla global ya existente), sin tabla nueva.

begin;

alter table public.connector_catalog
  add column if not exists platform_client_id text,
  add column if not exists platform_secret_vault text,
  add column if not exists platform_api_base text;

-- Superadmin carga/actualiza las llaves de la app global de un conector (el secret va a Vault; el client_id no es secreto).
create or replace function public.set_connector_platform_app(p_key text, p_client_id text, p_client_secret text, p_api_base text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _sv text := 'platform_' || p_key || '_secret';
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  if not exists (select 1 from public.connector_catalog where key = p_key) then
    raise exception 'Conector inexistente' using errcode='22023'; end if;
  if coalesce(p_client_secret,'') <> '' then perform public._vault_upsert(_sv, p_client_secret); end if;
  update public.connector_catalog set
    platform_client_id = coalesce(nullif(p_client_id,''), platform_client_id),
    platform_secret_vault = _sv,
    platform_api_base = nullif(p_api_base,''),
    updated_at = now()
  where key = p_key;
  return jsonb_build_object('ok', true);
end $function$;
revoke all on function public.set_connector_platform_app(text, text, text, text) from public, anon;
grant execute on function public.set_connector_platform_app(text, text, text, text) to authenticated;

-- Estado para la UI (superadmin): ¿configurada? + pista del client_id + api_base. NO expone el secreto.
create or replace function public.connector_platform_app_status(p_key text)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _cid text; _sv text; _base text; _has boolean;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  select platform_client_id, platform_secret_vault, platform_api_base into _cid, _sv, _base
    from public.connector_catalog where key = p_key;
  _has := _sv is not null and exists (select 1 from vault.decrypted_secrets where name = _sv and coalesce(decrypted_secret,'') <> '');
  return jsonb_build_object('configured', (_cid is not null and _has),
    'client_id_hint', case when _cid is null then null else left(_cid, 6) || '…' end,
    'api_base', _base);
end $function$;
revoke all on function public.connector_platform_app_status(text) from public, anon;
grant execute on function public.connector_platform_app_status(text) to authenticated;

-- El Edge (service_role) lee las llaves globales para el handshake/sync (fallback cuando el entorno no las tiene).
create or replace function public.connector_platform_app_creds(p_key text)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _cid text; _sv text; _base text; _secret text;
begin
  select platform_client_id, platform_secret_vault, platform_api_base into _cid, _sv, _base
    from public.connector_catalog where key = p_key;
  if _sv is not null then select decrypted_secret into _secret from vault.decrypted_secrets where name = _sv; end if;
  return jsonb_build_object('client_id', _cid, 'client_secret', coalesce(_secret,''), 'api_base', _base);
end $function$;
revoke all on function public.connector_platform_app_creds(text) from public, authenticated, anon;
grant execute on function public.connector_platform_app_creds(text) to service_role;

-- La UI deriva "conectado" del estado REAL del OAuth (connector_oauth.status), no solo del entitlement: así el panel
-- no afirma "conectado" cuando el token ya no existe. Se añade 'connected' al read del catálogo (reemplaza migr147).
create or replace function public.get_connector_catalog()
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select coalesce(jsonb_agg(jsonb_build_object(
    'key', c.key, 'name', c.name, 'category', c.category, 'status', c.status,
    'icon', c.icon, 'active', coalesce(e.active, false),
    'connected', coalesce(o.status = 'connected', false)
  ) order by c.sort), '[]'::jsonb)
  from public.connector_catalog c
  left join public.connector_entitlements e
    on e.connector_key = c.key and e.tenant_id = public.current_tenant()
  left join public.connector_oauth o
    on o.connector_key = c.key and o.tenant_id = public.current_tenant();
$function$;
revoke all on function public.get_connector_catalog() from public, anon;
grant execute on function public.get_connector_catalog() to authenticated;

commit;
