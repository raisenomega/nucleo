-- CONNECTOR HUB · endurecimiento de seguridad (hallazgos de auditoría de caza):
-- (A) Las lecturas del respaldo (snapshot crudo de QuickBooks con PII) exigían solo tenant → ahora CEO+.
-- (B) connector_oauth_revoke_begin DEVOLVÍA el refresh token al browser (rol authenticated) = fuga de secreto.
--     Ahora revoke_begin solo autoriza (CEO) y devuelve tenant_id; el Edge lee el refresh por service_role y
--     limpia vía connector_oauth_disconnect (service_role), que además borra la ref del client_secret BYO.

begin;

-- (A) Respaldo solo para CEO o superior (el dump crudo trae PII/montos). Antes: grant a authenticated sin guard.
create or replace function public.connector_backup_sessions(p_key text)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(to_jsonb(s) order by s.started_at desc) from (
    select id, status, counts, error, started_at, finished_at
    from public.connector_sync_session
    where tenant_id = public.current_tenant() and connector_key = p_key
    order by started_at desc limit 50) s), '[]'::jsonb);
end $function$;
revoke all on function public.connector_backup_sessions(text) from public, anon;
grant execute on function public.connector_backup_sessions(text) to authenticated;

create or replace function public.connector_backup_export(p_key text)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
    'entity_type', entity_type, 'external_id', external_id, 'payload', payload)
    order by entity_type, external_id)
  from public.connector_import
  where tenant_id = public.current_tenant() and connector_key = p_key), '[]'::jsonb);
end $function$;
revoke all on function public.connector_backup_export(text) from public, anon;
grant execute on function public.connector_backup_export(text) to authenticated;

create or replace function public.connector_sync_latest(p_key text)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  return (select to_jsonb(s) from (
    select status, counts, error, started_at, finished_at
    from public.connector_sync_session
    where tenant_id = public.current_tenant() and connector_key = p_key
    order by started_at desc limit 1) s);
end $function$;
revoke all on function public.connector_sync_latest(text) from public, anon;
grant execute on function public.connector_sync_latest(text) to authenticated;

-- (B) Desconectar seguro. revoke_begin (CEO): autoriza y devuelve tenant_id — NO devuelve el refresh al cliente.
create or replace function public.connector_oauth_revoke_begin(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant();
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  return jsonb_build_object('ok', true, 'tenant_id', _t);
end $function$;
revoke all on function public.connector_oauth_revoke_begin(text) from public, anon;
grant execute on function public.connector_oauth_revoke_begin(text) to authenticated;

-- disconnect (service_role): lo llama el Edge tras revocar en Intuit. Limpia tokens/estado/entitlement + ref del secret BYO.
create or replace function public.connector_oauth_disconnect(p_tenant uuid, p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  update public.connector_oauth set status='disconnected', access_vault=null, refresh_vault=null,
    client_secret_vault=null, realm_id=null, expires_at=null, state=null, updated_at=now()
  where tenant_id=p_tenant and connector_key=p_key;
  update public.connector_entitlements set active=false, updated_at=now()
  where tenant_id=p_tenant and connector_key=p_key;
  return jsonb_build_object('ok', true);
end $function$;
revoke all on function public.connector_oauth_disconnect(uuid, text) from public, authenticated, anon;
grant execute on function public.connector_oauth_disconnect(uuid, text) to service_role;

commit;
