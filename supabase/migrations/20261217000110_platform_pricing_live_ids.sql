-- ============================================================================
-- R5.1 · CATÁLOGO DE PRECIOS DE PLATAFORMA con los Stripe price_id VIVOS (LIVE).
--   (1) platform_plans: set stripe_price_id + stripe_product_id de los 3 planes.
--   (2) platform_addons: tabla nueva (pack 21 / forense / 3 email + buzón extra),
--       global-por-diseño (sin tenant_id → allowlist cat.8), RLS default-deny.
--   (3) get_platform_pricing(): lectura superadmin (planes+addons, sin secretos;
--       el price_id NO es secreto). El checkout real (próxima rodaja) leerá de aquí.
-- ============================================================================
begin;

-- ── (1) planes: price_id + product_id vivos ──
update public.platform_plans set stripe_price_id='price_1UnecLIi4B7TutWnIEhRZpXz', stripe_product_id='prod_VpJEtz5guyijMm', updated_at=now() where plan_base='plan_starter';
update public.platform_plans set stripe_price_id='price_1UnefBIi4B7TutWnTo5JKOih', stripe_product_id='prod_VpJHIK4N4Yfoi6', updated_at=now() where plan_base='plan_pro';
update public.platform_plans set stripe_price_id='price_1UnehGIi4B7TutWnpZ8LuMQT', stripe_product_id='prod_VpJJ4VcZZLScj0', updated_at=now() where plan_base='plan_enterprise';

-- ── (2) catálogo de add-ons ──
create table if not exists public.platform_addons (
  addon_code text primary key,
  name text not null,
  amount numeric not null,
  currency text not null default 'usd',
  billing_period text not null default 'month',
  stripe_price_id text,
  stripe_product_id text,
  active boolean not null default true,
  updated_at timestamptz default now()
);
alter table public.platform_addons enable row level security;
revoke all on public.platform_addons from anon, authenticated;
-- RLS default-deny: sin policy → solo RPCs definer / service_role.

insert into public.platform_addons (addon_code, name, amount, stripe_price_id, stripe_product_id) values
  ('pack_21',      'Escuadrón Completo (21 Agentes IA)',          199, 'price_1UnencIi4B7TutWnRtVQAWrM', 'prod_VpJQPvzps6ri6x'),
  ('forense',      'Agente Fiscal y Contable IA (Forense)',        99, 'price_1UneqqIi4B7TutWnRcNIDIuf', 'prod_VpJTckLdXvzv5G'),
  ('email_basico', 'Email corporativo — Básico (3 buzones)',       19, 'price_1UneviIi4B7TutWnSHmcYMeG', 'prod_VpJYcI4LoOfqEf'),
  ('email_equipo', 'Email corporativo — Equipo (10 buzones)',      49, 'price_1UnewhIi4B7TutWn9ZADV1Px', 'prod_VpJZdVbcZxtewZ'),
  ('email_negocio','Email corporativo — Negocio (25 buzones)',     99, 'price_1UnexhIi4B7TutWnYfbZujxT', 'prod_VpJaj4kXm3xRa9'),
  ('email_extra',  'Email corporativo — Buzón adicional',           9, 'price_1UnezcIi4B7TutWntCJ0f1sB', 'prod_VpJc7zg52NhHJF')
on conflict (addon_code) do update set name=excluded.name, amount=excluded.amount,
  stripe_price_id=excluded.stripe_price_id, stripe_product_id=excluded.stripe_product_id, updated_at=now();

-- ── (3) lectura superadmin (planes + addons; sin secretos) ──
create or replace function public.get_platform_pricing()
 returns jsonb language plpgsql stable security definer set search_path to 'public'
as $fn$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  return jsonb_build_object(
    'plans', (select coalesce(jsonb_agg(jsonb_build_object(
        'plan_base', plan_base, 'amount', amount, 'currency', currency, 'billing_period', billing_period,
        'stripe_price_id', stripe_price_id, 'stripe_product_id', stripe_product_id, 'active', active
      ) order by amount), '[]'::jsonb) from public.platform_plans),
    'addons', (select coalesce(jsonb_agg(jsonb_build_object(
        'addon_code', addon_code, 'name', name, 'amount', amount, 'currency', currency, 'billing_period', billing_period,
        'stripe_price_id', stripe_price_id, 'stripe_product_id', stripe_product_id, 'active', active
      ) order by amount desc), '[]'::jsonb) from public.platform_addons)
  );
end $fn$;
revoke all on function public.get_platform_pricing() from public, anon;
grant execute on function public.get_platform_pricing() to authenticated;

commit;
