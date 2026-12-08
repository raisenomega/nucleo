-- "Ver DEMO" ROBUSTO con login ANÓNIMO (sin credenciales que filtrar). El super-admin (dev@nucleo.com) prende/
-- apaga el modo demo del tenant desde /tenants (controla la visibilidad del botón del hero). Cada visitante entra
-- con una sesión ANÓNIMA propia que demo_join ata SOLO al tenant demo → aislada por RLS + protegida por el
-- write-guard demo (no borra, no toca config, no anula) + reset nocturno. Ninguna key expuesta.

-- Super-admin: prende/apaga el modo demo del tenant (= visibilidad del botón Ver DEMO).
create or replace function public.admin_set_tenant_demo(p_tenant_id uuid, p_enabled boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  update public.tenants set is_demo_tenant = p_enabled where id = p_tenant_id;
end; $$;
grant execute on function public.admin_set_tenant_demo(uuid, boolean) to authenticated;
revoke execute on function public.admin_set_tenant_demo(uuid, boolean) from public, anon;

-- Listado de tenants para el panel super-admin + estado de demo (isDemo) para el switch.
create or replace function public.admin_list_tenants()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', t.id, 'legalName', t.legal_name, 'slug', t.slug,
      'isDemo', coalesce(t.is_demo_tenant, false),
      'agents', coalesce((select jsonb_agg(e.agent_code order by e.agent_code)
                          from public.agent_entitlements e where e.tenant_id = t.id and e.active), '[]'::jsonb)
    ) order by t.legal_name) from public.tenants t), '[]'::jsonb);
end; $$;
grant execute on function public.admin_list_tenants() to authenticated;

-- ¿Este host es un tenant en modo demo? (anon, barato) — gatea el auto-login antes de crear sesión anónima.
create or replace function public._public_is_demo_host(_hostname text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_demo_tenant from public.tenants
    where id = public._landing_resolve_tenant(_hostname)), false);
$$;
revoke all on function public._public_is_demo_host(text) from public;
grant execute on function public._public_is_demo_host(text) to anon, authenticated;

-- Ata al usuario ANÓNIMO actual al tenant demo (profiles + user_roles) para que el hook de claims le dé
-- tenant_id + rol. Solo si el tenant está en modo demo. Idempotente y solo-INSERT (no dispara el write-guard).
create or replace function public.demo_join(_hostname text)
returns void language plpgsql security definer set search_path = public as $$
declare _t uuid; _uid uuid := auth.uid();
begin
  if _uid is null then raise exception 'sin sesion' using errcode = '42501'; end if;
  _t := public._landing_resolve_tenant(_hostname);
  if _t is null or not coalesce((select is_demo_tenant from public.tenants where id = _t), false) then
    raise exception 'tenant no demo' using errcode = '42501'; end if;
  insert into public.profiles (id, tenant_id, email, full_name, status)
    values (_uid, _t, 'demo-' || _uid || '@demo.local', 'Invitado demo', 'approved')
    on conflict (id) do nothing;
  insert into public.user_roles (tenant_id, user_id, role)
    values (_t, _uid, 'ceo')
    on conflict (tenant_id, user_id, role) do nothing;
end; $$;
revoke all on function public.demo_join(text) from public;
grant execute on function public.demo_join(text) to anon, authenticated;
