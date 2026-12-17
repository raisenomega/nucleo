-- ============================================================================
-- R5.2a · DATOS DEL COCKPIT "Mis Ingresos" (superadmin). Dos RPCs definer:
--   admin_tenant_billing_list()        → grilla (una fila por tenant).
--   admin_tenant_billing_detail(uuid)  → modal (detalle extendido de un tenant).
-- Solo LECTURA. Guard is_superadmin(). Sin tablas nuevas. Campos de Stripe
-- (current_period_end / stripe_*) salen NULL hasta que haya cobro real (R5.2);
-- la UI los muestra como "pendiente", no inventados.
-- ============================================================================
begin;

create or replace function public.admin_tenant_billing_list()
 returns jsonb language plpgsql stable security definer set search_path to 'public'
as $fn$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', t.id, 'legalName', t.legal_name, 'slug', t.slug,
      'isDemo', coalesce(t.is_demo_tenant, false),
      'planBase', s.plan_base, 'status', s.status, 'packCode', s.pack_code,
      'planAmount', p.amount,
      'forense', coalesce(t.forense_addon_active, false),
      'agentsCount', (select count(*) from public.agent_entitlements e where e.tenant_id = t.id and e.active),
      'usersCount', (select count(*) from public.profiles pr where pr.tenant_id = t.id),
      'createdAt', t.created_at,
      'currentPeriodEnd', s.current_period_end,
      'hasStripe', s.stripe_subscription_id is not null
    ) order by t.legal_name)
    from public.tenants t
    left join public.tenant_subscription s on s.tenant_id = t.id
    left join public.platform_plans p on p.plan_base = s.plan_base
  ), '[]'::jsonb);
end $fn$;
revoke all on function public.admin_tenant_billing_list() from public, anon;
grant execute on function public.admin_tenant_billing_list() to authenticated;

create or replace function public.admin_tenant_billing_detail(p_tenant_id uuid)
 returns jsonb language plpgsql stable security definer set search_path to 'public'
as $fn$
declare _t record; _s record;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  select * into _t from public.tenants where id = p_tenant_id;
  if _t.id is null then raise exception 'Tenant inexistente' using errcode='22023'; end if;
  select * into _s from public.tenant_subscription where tenant_id = p_tenant_id;
  return jsonb_build_object(
    'id', _t.id, 'legalName', _t.legal_name, 'slug', _t.slug,
    'isDemo', coalesce(_t.is_demo_tenant, false), 'createdAt', _t.created_at,
    'usersCount', (select count(*) from public.profiles pr where pr.tenant_id = p_tenant_id),
    'plan', jsonb_build_object(
      'planBase', _s.plan_base, 'status', _s.status,
      'amount', (select amount from public.platform_plans where plan_base = _s.plan_base),
      'currentPeriodEnd', _s.current_period_end,
      'stripeCustomerId', _s.stripe_customer_id,
      'stripeSubscriptionId', _s.stripe_subscription_id),
    'agents', coalesce((select jsonb_agg(e.agent_code order by e.agent_code)
                        from public.agent_entitlements e where e.tenant_id = p_tenant_id and e.active), '[]'::jsonb),
    'addons', (select coalesce(jsonb_agg(jsonb_build_object(
        'code', a.addon_code, 'name', a.name, 'amount', a.amount,
        'active', case a.addon_code
          when 'forense' then coalesce(_t.forense_addon_active, false)
          when 'pack_21' then coalesce(_s.pack_code = 'pack_enterprise', false)
          else false end
      ) order by a.amount desc), '[]'::jsonb) from public.platform_addons a)
  );
end $fn$;
revoke all on function public.admin_tenant_billing_detail(uuid) from public, anon;
grant execute on function public.admin_tenant_billing_detail(uuid) to authenticated;

commit;
