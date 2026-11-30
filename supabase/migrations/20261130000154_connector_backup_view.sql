-- CONNECTOR HUB · R3d — VISTA "BACKUP DE TERCEROS" (SOLO LECTURA). Lista las sesiones de sync del tenant con
-- conteos honestos (bajados por entidad) y DESCARGA el snapshot crudo (el respaldo original de QuickBooks).
-- No crea tablas: lee connector_sync_session + connector_import (R3c). RLS + current_tenant() aíslan al tenant.
-- Nota: el export agrega todo el snapshot vigente en un jsonb (ok para el scope actual; paginar si crece mucho).
-- El mapeo del dato REAL a cada departamento (clientes→CRM, etc.) llega en R3e+.

begin;

-- La UI lista el historial de sesiones de sync de un conector (estado, conteos por entidad, fechas). 50 recientes.
create or replace function public.connector_backup_sessions(p_key text)
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select coalesce(jsonb_agg(to_jsonb(s) order by s.started_at desc), '[]'::jsonb) from (
    select id, status, counts, error, started_at, finished_at
    from public.connector_sync_session
    where tenant_id = public.current_tenant() and connector_key = p_key
    order by started_at desc limit 50) s;
$function$;
revoke all on function public.connector_backup_sessions(text) from public, anon;
grant execute on function public.connector_backup_sessions(text) to authenticated;

-- La UI descarga el respaldo: el snapshot crudo VIGENTE del conector (dato original tal cual, re-descargable).
create or replace function public.connector_backup_export(p_key text)
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select coalesce(jsonb_agg(jsonb_build_object(
    'entity_type', entity_type, 'external_id', external_id, 'payload', payload)
    order by entity_type, external_id), '[]'::jsonb)
  from public.connector_import
  where tenant_id = public.current_tenant() and connector_key = p_key;
$function$;
revoke all on function public.connector_backup_export(text) from public, anon;
grant execute on function public.connector_backup_export(text) to authenticated;

commit;
