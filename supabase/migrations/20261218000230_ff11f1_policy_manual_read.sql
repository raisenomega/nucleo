begin;

-- FF-11f.1 · Documento #1 Manual de Políticas y Procedimientos Contables (Capa 6). SOLO LECTURA: el manual se
-- DERIVA de los ajustes reales del tenant (método contable, inventario, nómina) + texto canónico en el dominio.
-- No hay tabla ni estado nuevo: el dueño edita las fuentes en Configuración y el manual las refleja.
create or replace function public.get_forense_policy_manual()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant(); v_active boolean;
  v_basis text; v_costing text; v_weekly numeric; v_ot numeric;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  select forense_addon_active, accounting_basis, costing_method
    into v_active, v_basis, v_costing from public.tenants where id = v_tenant;
  if not (coalesce(v_active, false) or public.is_platform_subsidized(v_tenant)) then
    return jsonb_build_object('state','locked');
  end if;
  select weekly_hours_limit, overtime_multiplier into v_weekly, v_ot
    from public.attendance_config where tenant_id = v_tenant;
  return jsonb_build_object('state','ok', 'can_act', public.is_ceo_or_above(),
    'accounting_basis', coalesce(v_basis, 'cash'),
    'costing_method', coalesce(v_costing, 'weighted_avg'),
    'weekly_hours_limit', coalesce(v_weekly, 40),
    'overtime_multiplier', coalesce(v_ot, 1.5),
    'framework', 'us_gaap');
end; $$;
revoke all on function public.get_forense_policy_manual() from public, anon;
grant execute on function public.get_forense_policy_manual() to authenticated;

commit;
