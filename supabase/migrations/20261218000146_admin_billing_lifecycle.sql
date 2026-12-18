-- ============================================================================
-- A2·4 · Herramientas super-admin de ciclo de vida de ACCESO en "Mis Ingresos".
--   1) admin_set_billing_lifecycle(tenant, action, grace_days=5): toca SOLO
--      status + grace_until (nunca plan_base/pack/Stripe). Acciones:
--        reactivate   → status='active',   grace_until=null
--        extend_grace → status='paused',   grace_until=now()+grace_days días
--        suspend      → status='disabled', grace_until=null (bloqueo inmediato;
--                       NO cancela la sub de Stripe — eso es cobro, acción aparte)
--      Upsert que preserva plan_base/pack/stripe (no los nombra en el insert).
--      Guard is_superadmin(). Devuelve {status, graceUntil} para refrescar la UI.
--   2) admin_tenant_billing_detail: agrega graceUntil al bloque plan (para que el
--      modal muestre los días de gracia restantes). Resto idéntico a ..120.
-- ============================================================================
begin;

create or replace function public.admin_set_billing_lifecycle(
  p_tenant_id uuid, p_action text, p_grace_days int default 5)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
declare _status text; _grace timestamptz; _r record;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  if p_tenant_id is null then raise exception 'tenant nulo' using errcode='22023'; end if;
  if    p_action = 'reactivate'   then _status := 'active';   _grace := null;
  elsif p_action = 'suspend'      then _status := 'disabled'; _grace := null;
  elsif p_action = 'extend_grace' then _status := 'paused';
        _grace := now() + make_interval(days => greatest(coalesce(p_grace_days, 5), 1));
  else  raise exception 'accion desconocida: %', p_action using errcode='22023';
  end if;

  insert into public.tenant_subscription (tenant_id, status, grace_until, updated_at)
  values (p_tenant_id, _status, _grace, now())
  on conflict (tenant_id) do update set
    status = excluded.status, grace_until = excluded.grace_until, updated_at = now();

  select status, grace_until into _r from public.tenant_subscription where tenant_id = p_tenant_id;
  return jsonb_build_object('status', _r.status, 'graceUntil', _r.grace_until);
end $fn$;
revoke all on function public.admin_set_billing_lifecycle(uuid, text, int) from public, anon;
grant execute on function public.admin_set_billing_lifecycle(uuid, text, int) to authenticated;

-- Detalle: agrega graceUntil al bloque plan (resto idéntico a ..120)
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
      'graceUntil', _s.grace_until,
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
