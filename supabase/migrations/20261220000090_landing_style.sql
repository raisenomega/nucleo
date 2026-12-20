-- Rebanada 1 (Tipo de Landing): columna landing_style por tenant.
-- Fail-safe: default 'clasico' (el layout actual). CHECK solo permite estilos que RENDERIZAN hoy;
-- cada estilo futuro amplía este CHECK en su propia rebanada. El RPC _public_get_landing_home ya
-- devuelve to_jsonb(c) de toda la fila, así que landing_style viaja solo en el blob `hero` (sin tocar RPC).

alter table public.tenant_landing_config
  add column if not exists landing_style text not null default 'clasico';

alter table public.tenant_landing_config
  drop constraint if exists tenant_landing_config_landing_style_chk;

alter table public.tenant_landing_config
  add constraint tenant_landing_config_landing_style_chk
  check (landing_style in ('clasico'));
