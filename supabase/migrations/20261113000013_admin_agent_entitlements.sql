-- Superadmin · otorgar/revocar acceso a agentes por tenant (provisional hasta que Stripe lo haga solo).
-- Dos RPCs SECURITY DEFINER con guard is_superadmin() (agent_entitlements no tiene grant de escritura a
-- authenticated; su policy admin ya es for all using(is_superadmin()), pero el write va por RPC controlado).
-- Solo-función (no define estructuras de datos).

create or replace function public.admin_list_tenants()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', t.id, 'legalName', t.legal_name, 'slug', t.slug,
      'agents', coalesce((select jsonb_agg(e.agent_code order by e.agent_code)
                          from public.agent_entitlements e where e.tenant_id = t.id and e.active), '[]'::jsonb)
    ) order by t.legal_name) from public.tenants t), '[]'::jsonb);
end; $$;
grant execute on function public.admin_list_tenants() to authenticated;

create or replace function public.admin_set_agent_entitlement(p_tenant_id uuid, p_agent_code text, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  insert into public.agent_entitlements (tenant_id, agent_code, active, activated_by)
  values (p_tenant_id, p_agent_code, p_active, auth.uid())
  on conflict (tenant_id, agent_code) do update set active = excluded.active, activated_by = auth.uid();
end; $$;
grant execute on function public.admin_set_agent_entitlement(uuid, text, boolean) to authenticated;
