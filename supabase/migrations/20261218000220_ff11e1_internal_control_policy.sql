begin;

-- FF-11e.1 · Documento #4 Política de Control Interno (Capa 6). La política COSO es contenido canónico
-- (vive en el dominio); aquí solo persisten los thresholds en $ que el dueño ajusta (una fila por tenant).
create table if not exists public.internal_control_policy (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  dual_auth_threshold numeric not null default 0,
  petty_cash_limit numeric not null default 0,
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.internal_control_policy enable row level security;
drop policy if exists internal_control_policy_select on public.internal_control_policy;
create policy internal_control_policy_select on public.internal_control_policy
  for select to authenticated using (tenant_id = public.current_tenant());
revoke insert, update, delete on public.internal_control_policy from anon, authenticated;

create or replace function public.forense_icp_set(p_dual_auth numeric, p_petty_cash numeric)
returns text language plpgsql security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant();
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if not exists (select 1 from public.tenants where id = v_tenant and forense_addon_active) then
    raise exception 'ADDON_INACTIVE'; end if;
  insert into public.internal_control_policy (tenant_id, dual_auth_threshold, petty_cash_limit, updated_by)
  values (v_tenant, greatest(coalesce(p_dual_auth, 0), 0), greatest(coalesce(p_petty_cash, 0), 0), auth.uid())
  on conflict (tenant_id) do update
    set dual_auth_threshold = excluded.dual_auth_threshold, petty_cash_limit = excluded.petty_cash_limit,
        updated_by = excluded.updated_by, updated_at = now();
  return 'saved';
end; $$;
revoke all on function public.forense_icp_set(numeric, numeric) from public, anon;
grant execute on function public.forense_icp_set(numeric, numeric) to authenticated;

create or replace function public.get_forense_icp()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant(); v_active boolean; v_row public.internal_control_policy;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  select forense_addon_active into v_active from public.tenants where id = v_tenant;
  if not (coalesce(v_active, false) or public.is_platform_subsidized(v_tenant)) then
    return jsonb_build_object('state','locked');
  end if;
  select * into v_row from public.internal_control_policy where tenant_id = v_tenant;
  return jsonb_build_object('state','ok', 'can_act', public.is_ceo_or_above(),
    'dual_auth_threshold', coalesce(v_row.dual_auth_threshold, 0),
    'petty_cash_limit', coalesce(v_row.petty_cash_limit, 0),
    'has_row', v_row.tenant_id is not null);
end; $$;
revoke all on function public.get_forense_icp() from public, anon;
grant execute on function public.get_forense_icp() to authenticated;

commit;
