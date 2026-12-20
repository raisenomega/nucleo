-- Fase 2a — SKU explícito: plan_base en marketing_pricing_tiers (fin del mapeo por índice).
-- Backfill por el orden vivo verificado (1=Starter, 2=Pro, 3=Enterprise).

alter table public.marketing_pricing_tiers
  add column if not exists plan_base text;

update public.marketing_pricing_tiers set plan_base = 'plan_starter'    where display_order = 1 and plan_base is null;
update public.marketing_pricing_tiers set plan_base = 'plan_pro'        where display_order = 2 and plan_base is null;
update public.marketing_pricing_tiers set plan_base = 'plan_enterprise' where display_order = 3 and plan_base is null;

alter table public.marketing_pricing_tiers
  drop constraint if exists marketing_pricing_tiers_plan_base_chk;
alter table public.marketing_pricing_tiers
  add constraint marketing_pricing_tiers_plan_base_chk
  check (plan_base is null or plan_base in ('plan_starter','plan_pro','plan_enterprise'));
