-- FF-1 Optimizer Fiscal Forense: flag per-tenant del add-on (gate teaser vs sesión activa).
-- Se otorga por COMPRA del add-on (no por toggle del CEO). Default false: nadie lo tiene al inicio.
-- No requiere policy nueva: tenants ya tiene RLS; la columna se lee bajo la policy existente del tenant.
alter table public.tenants
  add column if not exists forense_addon_active boolean not null default false;

comment on column public.tenants.forense_addon_active is
  'Add-on Optimizer Fiscal Forense contratado. Gate del teaser vs la sesión activa en /forense. Se activa por compra, no por toggle.';
