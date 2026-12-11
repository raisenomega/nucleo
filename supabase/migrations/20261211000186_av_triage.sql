-- AV-GLOBAL · AV-G5c — Triage determinista del incidente (solo informa, no ejecuta acciones).
-- Spec: docs-nucleo/AV-GLOBAL-NUCLEO.md §6 (AV-G5c)
--
-- En cada malware 'critical', _av_triage correlaciona el historial (uploader + tenant en 24h, si
-- ya esta suspendido) y arma {summary, recommendation}. log_av_event lo embebe en metadata.triage
-- ANTES de insertar (contexto PREVIO, excluye el actual). get_av_events lo proyecta al modal.
-- 100% determinista/auditable: ni IA ni accion automatica. La IP no se correlaciona (no es
-- capturable en el camino de storage; queda para el paperclip del portal).

-- 1) Correlador (interno; devuelve el objeto triage) --------------------------------------
create or replace function public._av_triage(_uploader uuid, _tenant uuid, _bucket text, _reason text)
returns jsonb
language plpgsql security definer set search_path to 'public', 'auth'
as $fn$
declare _up int := 0; _tn int := 0; _susp boolean := false; _reco text; _sum text;
begin
  if _uploader is not null then
    select count(*) into _up from public.guardian_events
      where user_id = _uploader and event_type = 'suspicious_activity' and severity = 'critical'
        and metadata->>'provider' = 'cloudmersive' and created_at > now() - interval '24 hours';
    select exists(select 1 from auth.users
      where id = _uploader and banned_until is not null and banned_until > now()) into _susp;
  end if;
  if _tenant is not null then
    select count(*) into _tn from public.guardian_events
      where tenant_id = _tenant and event_type = 'suspicious_activity' and severity = 'critical'
        and metadata->>'provider' = 'cloudmersive' and created_at > now() - interval '24 hours';
  end if;
  _sum := 'Uploader: ' || coalesce(_up::text, '0') || ' malware previos en 24h'
          || case when _uploader is null then ' (subida directa de storage, sin uploader atribuible)' else '' end
          || '. Tenant: ' || coalesce(_tn::text, '0') || ' en 24h. Bucket: ' || coalesce(_bucket, 'n/d') || '.';
  if _susp then
    _reco := 'Uploader YA suspendido. Revisar alcance; si el patron persiste en el tenant, evaluar bloqueo del tenant.';
  elsif _uploader is not null and _up >= 1 then
    _reco := 'REINCIDENTE (' || _up || ' previos en 24h): el auto-bloqueo determinista actua a los 2 en 10 min. Revisar y, si aplica, Suspender uploader.';
  elsif _tn >= 3 then
    _reco := 'FOCO EN TENANT (' || _tn || ' incidentes en 24h): posible campana contra este tenant. Revisar el tenant y avisar al cliente.';
  elsif _uploader is null then
    _reco := 'Subida directa de storage sin uploader (CLI/dashboard/service). Archivo en cuarentena; verificar origen de la subida.';
  else
    _reco := 'Incidente aislado: archivo ya en cuarentena. Sin accion adicional requerida; monitorear.';
  end if;
  return jsonb_build_object('uploaderMalware24h', _up, 'tenantMalware24h', _tn,
                            'alreadySuspended', _susp, 'summary', _sum, 'recommendation', _reco);
end
$fn$;
revoke execute on function public._av_triage(uuid, uuid, text, text) from public, anon, authenticated;
grant  execute on function public._av_triage(uuid, uuid, text, text) to service_role;

-- 2) log_av_event: embebe el triage en metadata (solo en critical) ------------------------
create or replace function public.log_av_event(
  _bucket text, _path text, _severity text, _reason text, _tenant uuid, _uploader uuid
) returns void
language plpgsql security definer set search_path to 'public'
as $fn$
declare _admin record; _triage jsonb := null;
begin
  if _severity = 'critical' then _triage := public._av_triage(_uploader, _tenant, _bucket, _reason); end if;
  insert into public.guardian_events (tenant_id, user_id, event_type, severity, metadata)
  values (_tenant, _uploader, 'suspicious_activity', _severity,
    jsonb_strip_nulls(jsonb_build_object('summary', 'AV: ' || _reason, 'bucket', _bucket, 'path', _path,
                       'reason', _reason, 'provider', 'cloudmersive', 'triage', _triage)));
  if _severity = 'critical' then
    for _admin in
      select ur.user_id, p.tenant_id from public.user_roles ur
      join public.profiles p on p.id = ur.user_id where ur.role = 'superadmin'
    loop
      perform public._notify_user(_admin.tenant_id, _admin.user_id, 'security',
        'Antivirus: malware en cuarentena', _reason || ' · ' || _bucket || '/' || _path,
        'guardian_event', null);
    end loop;
    perform public._av_check_repeat_offender(_uploader, _tenant, _reason);
  end if;
end
$fn$;
revoke execute on function public.log_av_event(text, text, text, text, uuid, uuid) from public, anon, authenticated;
grant  execute on function public.log_av_event(text, text, text, text, uuid, uuid) to service_role;

-- 3) get_av_events: proyecta el triage al modal ------------------------------------------
create or replace function public.get_av_events(_limit int default 100)
returns jsonb
language plpgsql security definer set search_path to 'public'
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
               ge.user_id                                       as "userId",
               pu.full_name                                     as "userName",
               coalesce(t.display_name, t.legal_name, t.slug)   as "tenantName",
               ge.metadata->'triage'->>'summary'                as "triageSummary",
               ge.metadata->'triage'->>'recommendation'         as "triageRecommendation",
               ge.resolved
        from guardian_events ge
        left join tenants t on t.id = ge.tenant_id
        left join profiles pu on pu.id = ge.user_id
        where ge.metadata->>'provider' = 'cloudmersive'
        order by ge.created_at desc
        limit greatest(coalesce(_limit, 100), 1)) e)
  ) into _res;
  return _res;
end
$fn$;
