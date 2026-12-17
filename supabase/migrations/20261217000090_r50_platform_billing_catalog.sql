-- R5.0 — Base de datos del billing PLATAFORMA→tenant (Stripe regular, NO Connect). Solo data-model:
--   (1) platform_plans: catálogo de los 3 planes base (plan→precio→Price de Stripe). Fuente de verdad de
--       FACTURACIÓN; el display/copy sigue en marketing_pricing_tiers. Price objects canónicos (stripe_price_id)
--       → habilitan Customer Portal + prorrateo en upgrade/downgrade. price_id NULL hasta crearlos en el
--       dashboard de la cuenta de PLATAFORMA (se pegan luego, R5.1).
--   (2) tenant_subscription + columnas Stripe que faltaban (customer/subscription/price/period_end).
-- RLS default-deny en platform_plans (acceso solo por RPC definer superadmin / service_role del checkout R5.1),
-- mismo patrón que tenant_ai_billing / agent_model_policy. Idempotente. CERO checkout/webhook/Vault/enforcement.
begin;

-- (1) Catálogo de planes de plataforma (billing).
create table if not exists public.platform_plans (
  plan_base         text primary key check (plan_base in ('plan_starter','plan_pro','plan_enterprise')),
  amount            numeric(10,2) not null,
  currency          text not null default 'USD',
  billing_period    text not null default 'month' check (billing_period in ('month','year')),
  stripe_price_id   text,   -- Price recurrente de la cuenta de PLATAFORMA (nullable hasta crearlo en Stripe)
  stripe_product_id text,
  active            boolean not null default true,
  updated_at        timestamptz not null default now()
);
alter table public.platform_plans enable row level security;  -- sin policies: default-deny; acceso solo por RPC DEFINER (superadmin) / service_role (checkout R5.1).

-- Seed de montos (de D4: Starter $199 / Pro $349 / Enterprise $469). NO pisa stripe_price_id/product_id si ya existen.
insert into public.platform_plans(plan_base, amount, currency, billing_period) values
  ('plan_starter',    199.00, 'USD', 'month'),
  ('plan_pro',        349.00, 'USD', 'month'),
  ('plan_enterprise', 469.00, 'USD', 'month')
on conflict (plan_base) do update set
  amount=excluded.amount, currency=excluded.currency, billing_period=excluded.billing_period, updated_at=now();

-- (2) Columnas Stripe en tenant_subscription (todas nullable → no rompen filas existentes).
alter table public.tenant_subscription
  add column if not exists stripe_customer_id     text,
  add column if not exists stripe_subscription_id text,
  add column if not exists stripe_price_id        text,
  add column if not exists current_period_end     timestamptz;

commit;
