-- BYOK UX: permitir cambiar SOLO el modelo de IA sin re-ingresar la API key.
-- save_ai_credentials exige una key sk-ant- (re-cifra en Vault), así que no servía para "cambiar modelo".
-- update_ai_model toca únicamente tenant_ai_config.model (la key del Vault queda intacta). CEO-only,
-- requiere credenciales ya configuradas.

begin;

create or replace function public.update_ai_model(p_model text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _m text := nullif(trim(p_model),'');
begin
  if not is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if _m is null then return jsonb_build_object('saved',false,'error','Modelo requerido'); end if;
  update public.tenant_ai_config set model=_m, updated_at=now() where tenant_id=_t;
  if not found then return jsonb_build_object('saved',false,'error','No hay credenciales de IA configuradas'); end if;
  return jsonb_build_object('saved',true,'model',_m);
end $function$;

revoke all on function public.update_ai_model(text) from public;
grant execute on function public.update_ai_model(text) to authenticated;

commit;
