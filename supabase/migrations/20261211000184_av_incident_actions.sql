-- AV-GLOBAL · AV-G5a — Aviso instantáneo + atribución + acción dura (suspender uploader).
-- Spec: docs-nucleo/AV-GLOBAL-NUCLEO.md §6 (AV-G5)
--
-- 1) log_av_event: lo llama el edge (service_role). Inserta el evento AV en guardian_events con el
--    uploader (user_id) y, si es 'critical', NOTIFICA a TODOS los super-admin al instante
--    (reusa _notify_user). Antes el edge insertaba directo y se salteaba el aviso.
-- 2) suspend_user: acción dura HUMANA (botón del modal, con confirmación). Banea al usuario vía
--    auth.users.banned_until (lo hace cumplir Supabase Auth; reversible). Solo super-admin.
-- 3) get_av_events: se extiende para proyectar el uploader (userId + userName).

-- 1) Logger + notificador (service_role) ------------------------------------------------
create or replace function public.log_av_event(
  _bucket text, _path text, _severity text, _reason text, _tenant uuid, _uploader uuid
) returns void
language plpgsql security definer set search_path to 'public'
as $fn$
declare _admin record;
begin
  insert into public.guardian_events (tenant_id, user_id, event_type, severity, metadata)
  values (_tenant, _uploader, 'suspicious_activity', _severity,
    jsonb_build_object('summary', 'AV: ' || _reason, 'bucket', _bucket, 'path', _path,
                       'reason', _reason, 'provider', 'cloudmersive'));
  if _severity = 'critical' then
    for _admin in
      select ur.user_id, p.tenant_id from public.user_roles ur
      join public.profiles p on p.id = ur.user_id where ur.role = 'superadmin'
    loop
      perform public._notify_user(_admin.tenant_id, _admin.user_id, 'security',
        'Antivirus: malware en cuarentena', _reason || ' · ' || _bucket || '/' || _path,
        'guardian_event', null);
    end loop;
  end if;
end
$fn$;
revoke execute on function public.log_av_event(text, text, text, text, uuid, uuid) from public, anon, authenticated;
grant  execute on function public.log_av_event(text, text, text, text, uuid, uuid) to service_role;

-- 2) Acción dura: suspender uploader (super-admin, reversible) ---------------------------
create or replace function public.suspend_user(_user uuid, _reason text default null)
returns void
language plpgsql security definer set search_path to 'public', 'auth'
as $fn$
begin
  if not is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  update auth.users set banned_until = 'infinity'::timestamptz where id = _user;
  insert into public.guardian_events (tenant_id, user_id, event_type, severity, metadata)
  values ((select tenant_id from public.profiles where id = _user), _user, 'account_locked', 'high',
          jsonb_build_object('summary', 'Usuario suspendido por super-admin', 'reason', _reason, 'provider', 'cloudmersive'));
end
$fn$;
revoke execute on function public.suspend_user(uuid, text) from public, anon;
grant  execute on function public.suspend_user(uuid, text) to authenticated;

-- 3) get_av_events + uploader ------------------------------------------------------------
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
revoke execute on function public.get_av_events(int) from public, anon;
grant  execute on function public.get_av_events(int) to authenticated;
