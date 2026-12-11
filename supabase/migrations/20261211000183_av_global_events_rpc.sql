-- AV-GLOBAL · AV-G3 — RPC de observabilidad de antivirus (super-admin, sellado).
-- Spec: docs-nucleo/AV-GLOBAL-NUCLEO.md §6 (AV-G3)
--
-- Alimenta la pestaña "Antivirus" del panel /security. Lee los eventos AV de guardian_events
-- (metadata->>'provider'='cloudmersive') y proyecta los campos útiles (bucket/archivo/motivo/
-- tenant), más contadores y el progreso del backfill. Solo super-admin (mismo gate que
-- get_security_dashboard). NUNCA tenant-facing (LEY Sellado de Agentes).

create or replace function public.get_av_events(_limit int default 100)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $fn$
declare _res jsonb;
begin
  if not is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  select jsonb_build_object(
    'quarantined',   (select count(*) from guardian_events where metadata->>'provider' = 'cloudmersive' and severity = 'critical'),
    'deferred',      (select count(*) from guardian_events where metadata->>'provider' = 'cloudmersive' and severity = 'warning'),
    'oversize',      (select count(*) from guardian_events where metadata->>'provider' = 'cloudmersive' and severity = 'info'),
    'backfillDone',  (select count(*) from av_scan_backfill where status = 'dispatched'),
    'backfillTotal', (select count(*) from av_scan_backfill),
    'events', (select coalesce(jsonb_agg(to_jsonb(e) order by e."createdAt" desc), '[]'::jsonb) from (
        select ge.id,
               ge.created_at                                    as "createdAt",
               ge.severity,
               ge.metadata->>'reason'                           as reason,
               ge.metadata->>'bucket'                           as bucket,
               ge.metadata->>'path'                             as path,
               coalesce(t.display_name, t.legal_name, t.slug)   as "tenantName",
               ge.resolved
        from guardian_events ge
        left join tenants t on t.id = ge.tenant_id
        where ge.metadata->>'provider' = 'cloudmersive'
        order by ge.created_at desc
        limit greatest(coalesce(_limit, 100), 1)) e)
  ) into _res;
  return _res;
end
$fn$;

revoke execute on function public.get_av_events(int) from public, anon;
grant  execute on function public.get_av_events(int) to authenticated;
