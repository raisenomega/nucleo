-- Toggle de fulfillment por tenant (card en Configuración, patrón set_gl_enabled).
-- Nuevos tenants nacen en factura-directa (default false). Los tenants EXISTENTES no se tocan
-- (quien quiera apagarlo lo hace con el switch). Verificado: ninguna función de creación de
-- tenant setea fulfillment_enabled explícito, así que el default de columna gobierna a los nuevos.
alter table public.tenants alter column fulfillment_enabled set default false;

create or replace function public.set_fulfillment_enabled(p_enabled boolean)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare _t uuid := current_tenant();
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado'; end if;
  update public.tenants set fulfillment_enabled = p_enabled where id = _t;
  return p_enabled;
end $function$;
