-- CONNECTOR HUB · modo PLATAFORMA. El usuario final NO registra app ni pega keys: la app es UNA sola de la
-- plataforma (client_id/secret en secretos del Edge). Esta RPC inicia el handshake para el tenant actual
-- (genera el state server-side, estado pending) sin recibir credenciales. El Edge arma la URL de autorización
-- con el client_id global y completa el callback con el secret global.

begin;

create or replace function public.connector_oauth_platform_start(p_key text, p_return_url text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _state text := replace(gen_random_uuid()::text, '-', '');
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.connector_oauth(tenant_id, connector_key, state, return_url, status, updated_at)
    values(_t, p_key, _state, p_return_url, 'pending', now())
  on conflict (tenant_id, connector_key) do update set state=_state, return_url=p_return_url,
    status='pending', updated_at=now();
  return jsonb_build_object('state', _state);
end $function$;
revoke all on function public.connector_oauth_platform_start(text, text) from public, anon;
grant execute on function public.connector_oauth_platform_start(text, text) to authenticated;

commit;
