-- Fase 2c — precio del cobro visible: RPC definer que expone los montos AUTORITATIVOS de platform_plans
-- (RLS sin policies → no legible directo). Solo plan_base/amount/billing_period; NADA de stripe ids.

create or replace function public.get_platform_plans()
returns table(plan_base text, amount numeric, billing_period text)
language sql
security definer
set search_path = public
as $$
  select plan_base, amount, billing_period
    from public.platform_plans
   where active = true
   order by amount;
$$;

-- Gotcha DROP/CREATE: revocar PUBLIC/anon y conceder solo a authenticated.
revoke all on function public.get_platform_plans() from public, anon;
grant execute on function public.get_platform_plans() to authenticated;
