-- 210 · Portal Suscripciones (R-Sub1) — lectura del cliente de SUS suscripciones Stripe (definer, solo lectura).
-- El cliente del portal NO tiene claim tenant_id → current_tenant()=null; stripe_subscriptions es staff-only.
-- Mismo criterio de alcance que customer_service_tickets: perfil por auth.uid(), match por teléfono normalizado
-- O email (las suscripciones llevan ambos denormalizados). Sin abrir tablas de staff. Cero mutación.

-- (1) Lista de suscripciones del cliente + agregados honestos (ciclos pagados, compromiso, próximo cobro).
create or replace function public.customer_subscriptions()
returns table(
  id uuid, item_name text, item_kind text, frequency text,
  amount numeric, currency text, status text,
  current_period_end timestamptz, cancel_at_period_end boolean, canceled_at timestamptz,
  cycles_paid int, commitment_cycles int, created_at timestamptz
) language sql stable security definer set search_path to 'public' as $$
  select ss.id, ss.item_name, ss.item_kind, ss.frequency,
    ss.amount, ss.currency, ss.status,
    ss.current_period_end, ss.cancel_at_period_end, ss.canceled_at,
    coalesce(o.cycles_paid, 0) as cycles_paid,
    nullif(ss.metadata->>'commitment_cycles', '')::int as commitment_cycles,
    ss.created_at
  from public.stripe_subscriptions ss
  left join public.tenant_landing_orders o on o.id = ss.order_id
  where exists (
    select 1 from public.customer_profiles cp
    where cp.user_id = auth.uid() and cp.tenant_id = ss.tenant_id and (
      (nullif(regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g'), '') is not null
        and regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g') = regexp_replace(coalesce(ss.customer_phone, ''), '\D', '', 'g'))
      or (nullif(lower(coalesce(cp.email, '')), '') is not null
        and lower(cp.email) = lower(coalesce(ss.customer_email, '')))
    )
  )
  order by ss.created_at desc;
$$;

-- (2) Historial de cobros recurrentes de UNA suscripción del cliente (link por metadata->>subscription u order).
create or replace function public.customer_subscription_payments(p_sub_id uuid)
returns table(id uuid, amount numeric, currency text, status text, created_at timestamptz, payment_method_type text)
language sql stable security definer set search_path to 'public' as $$
  select sp.id, sp.amount, sp.currency, sp.status, sp.created_at, sp.payment_method_type
  from public.stripe_payments sp
  join public.stripe_subscriptions ss on ss.id = p_sub_id
  where sp.tenant_id = ss.tenant_id
    and (sp.metadata->>'subscription' = ss.stripe_subscription_id
      or (ss.order_id is not null and sp.landing_order_id = ss.order_id))
    and exists (
      select 1 from public.customer_profiles cp
      where cp.user_id = auth.uid() and cp.tenant_id = ss.tenant_id and (
        (nullif(regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g'), '') is not null
          and regexp_replace(coalesce(cp.phone, ''), '\D', '', 'g') = regexp_replace(coalesce(ss.customer_phone, ''), '\D', '', 'g'))
        or (nullif(lower(coalesce(cp.email, '')), '') is not null
          and lower(cp.email) = lower(coalesce(ss.customer_email, '')))
      )
    )
  order by sp.created_at desc;
$$;

revoke execute on function public.customer_subscriptions() from public;
grant execute on function public.customer_subscriptions() to authenticated;
revoke execute on function public.customer_subscription_payments(uuid) from public;
grant execute on function public.customer_subscription_payments(uuid) to authenticated;
