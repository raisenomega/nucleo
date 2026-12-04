-- CENTRO DE AYUDA R2 · Perfil 360 del tenant para la consola super-admin (solo lectura).
-- Agrega el contexto del tenant junto a sus tickets: identidad legal/fiscal (vive en public.tenants),
-- estado, agentes (agent_entitlements), connectors/add-ons (connector_entitlements) y contactos
-- (company_people). Guard is_superadmin(); no muta nada. Un solo RPC definer, sin tablas nuevas.
begin;

create or replace function public.help_admin_tenant_profile(p_tenant_id uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare _t record;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  select legal_name, display_name, status, created_at, contact_phone, business_type, entity_type,
         ein, merchant_number, incorporation_number,
         fiscal_address, fiscal_city, fiscal_state, fiscal_zip, insurance_policy
    into _t from public.tenants where id = p_tenant_id;
  if not found then raise exception 'tenant no existe' using errcode='42501'; end if;
  return jsonb_build_object(
    'tenant', to_jsonb(_t),
    'agents', coalesce((select jsonb_agg(agent_code order by agent_code)
       from public.agent_entitlements where tenant_id = p_tenant_id and active), '[]'::jsonb),
    'connectors', coalesce((select jsonb_agg(connector_key order by connector_key)
       from public.connector_entitlements where tenant_id = p_tenant_id and active), '[]'::jsonb),
    'people', coalesce((select jsonb_agg(jsonb_build_object(
         'role', person_role, 'name', full_name, 'title', title,
         'email', email, 'phone', phone, 'ownership', ownership_pct
       ) order by person_role, full_name)
       from public.company_people where tenant_id = p_tenant_id), '[]'::jsonb));
end $$;

revoke all on function public.help_admin_tenant_profile(uuid) from public, anon;
grant execute on function public.help_admin_tenant_profile(uuid) to authenticated;

commit;
