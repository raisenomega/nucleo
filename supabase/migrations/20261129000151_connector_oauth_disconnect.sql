-- CONNECTOR HUB · R3b — DESCONECTAR. El usuario puede cortar la conexión cuando quiera. Esta RPC (CEO) deja la
-- conexión local en 'disconnected', apaga el entitlement y devuelve el refresh token (desde Vault) para que el
-- Edge lo revoque también en Intuit (best-effort). Reconectar = volver a dar clic en "Conectar" (handshake nuevo).

begin;

create or replace function public.connector_oauth_revoke_begin(p_key text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant();
        _rv text := 'conn_' || current_tenant() || '_' || p_key || '_refresh';
        _refresh text;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  select decrypted_secret into _refresh from vault.decrypted_secrets where name = _rv;
  update public.connector_oauth set status='disconnected', access_vault=null, refresh_vault=null,
    realm_id=null, expires_at=null, state=null, updated_at=now()
  where tenant_id=_t and connector_key=p_key;
  update public.connector_entitlements set active=false, updated_at=now()
  where tenant_id=_t and connector_key=p_key;
  return jsonb_build_object('ok', true, 'refresh', coalesce(_refresh, ''));
end $function$;
revoke all on function public.connector_oauth_revoke_begin(text) from public, anon;
grant execute on function public.connector_oauth_revoke_begin(text) to authenticated;

commit;
