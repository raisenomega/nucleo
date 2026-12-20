-- Rebanada 2 (estilo Moderno): amplía el CHECK de landing_style para permitir 'moderno'.
-- Fail-safe se mantiene: solo estilos que RENDERIZAN hoy (clasico + moderno). Cada estilo futuro
-- amplía este mismo CHECK en su propia rebanada.

alter table public.tenant_landing_config
  drop constraint if exists tenant_landing_config_landing_style_chk;

alter table public.tenant_landing_config
  add constraint tenant_landing_config_landing_style_chk
  check (landing_style in ('clasico','moderno'));
