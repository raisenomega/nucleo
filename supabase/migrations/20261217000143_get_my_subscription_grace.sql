-- ============================================================================
-- A2·2a · get_my_subscription devuelve grace_until (la UI calcula activo/gracia/
--   bloqueado con billingState). Tenant-facing. Mantiene defaults honestos sin fila
--   (plan null, status active) → super-admin y demo nunca se bloquean. Agrega
--   revoke public/anon explícito (endurece sin romper: authenticated conserva el grant).
-- ============================================================================
begin;

create or replace function public.get_my_subscription()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _r record;
begin
  if _t is null then return jsonb_build_object('plan_base', null, 'status', 'active', 'pack_code', null, 'grace_until', null); end if;
  select plan_base, status, pack_code, grace_until into _r from public.tenant_subscription where tenant_id = _t;
  if not found then return jsonb_build_object('plan_base', null, 'status', 'active', 'pack_code', null, 'grace_until', null); end if;
  return jsonb_build_object('plan_base', _r.plan_base, 'status', _r.status, 'pack_code', _r.pack_code,
                           'grace_until', _r.grace_until);
end $function$;
revoke all on function public.get_my_subscription() from public, anon;
grant execute on function public.get_my_subscription() to authenticated;

commit;
