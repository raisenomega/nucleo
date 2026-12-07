-- /planes · permite el estado 'platform' en tenant_subscription: cuentas CUBIERTAS por la plataforma
-- núcleo (p.ej. Z Ramos, wudy.site) que NO facturan por núcleo. La UI oculta upsell/cobro y muestra un
-- badge honesto "Gestionada por la plataforma". Solo extiende el CHECK; no toca datos.

alter table public.tenant_subscription drop constraint if exists tenant_subscription_status_check;
alter table public.tenant_subscription add constraint tenant_subscription_status_check
  check (status in ('active', 'paused', 'disabled', 'platform'));
