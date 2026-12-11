-- AV-GLOBAL · AV-G5b — Auto-bloqueo determinista del reincidente (uploader + tenant).
-- Spec: docs-nucleo/AV-GLOBAL-NUCLEO.md §6 (AV-G5b)
--
-- Si el MISMO uploader dispara >= 2 malware 'critical' en 10 minutos, se auto-suspende
-- (auth.users.banned_until = 'infinity', reversible) y se registra account_locked + aviso.
-- Determinista y fail-safe: un hit AISLADO nunca castiga (umbral >= 2); nunca castiga a un
-- super-admin; idempotente (no re-banea a quien ya está baneado); sin uploader (subidas sin
-- owner, p.ej. CLI/dashboard) no hace nada. La dimensión IP queda reservada al paperclip del
-- portal (ahí sí hay request HTTP del cliente); en el camino de storage la IP no es capturable.

-- 1) Chequeo de reincidente (interno, lo llama log_av_event; service_role) ----------------
create or replace function public._av_check_repeat_offender(_uploader uuid, _tenant uuid, _reason text)
returns void
language plpgsql security definer set search_path to 'public', 'auth'
as $fn$
declare _cnt int; _admin record;
begin
  if _uploader is null then return; end if;                                    -- sin a quién culpar
  if exists (select 1 from public.user_roles where user_id = _uploader and role = 'superadmin')
  then return; end if;                                                         -- nunca a un super-admin
  select count(*) into _cnt
  from public.guardian_events
  where user_id = _uploader and event_type = 'suspicious_activity' and severity = 'critical'
    and metadata->>'provider' = 'cloudmersive'
    and created_at > now() - interval '10 minutes';
  if _cnt < 2 then return; end if;                                             -- un hit aislado NO castiga
  if exists (select 1 from auth.users where id = _uploader
             and banned_until is not null and banned_until > now())
  then return; end if;                                                         -- ya suspendido: idempotente
  update auth.users set banned_until = 'infinity'::timestamptz where id = _uploader;
  insert into public.guardian_events (tenant_id, user_id, event_type, severity, metadata)
  values (_tenant, _uploader, 'account_locked', 'high',
    jsonb_build_object('summary', 'Auto-suspendido: reincidente AV (' || _cnt || ' malware en 10 min)',
                       'reason', _reason, 'provider', 'cloudmersive', 'auto', true, 'hits', _cnt));
  for _admin in
    select ur.user_id, p.tenant_id from public.user_roles ur
    join public.profiles p on p.id = ur.user_id where ur.role = 'superadmin'
  loop
    perform public._notify_user(_admin.tenant_id, _admin.user_id, 'security',
      'Antivirus: uploader auto-suspendido',
      'Reincidente (' || _cnt || ' malware en 10 min) suspendido automaticamente',
      'guardian_event', null);
  end loop;
end
$fn$;
revoke execute on function public._av_check_repeat_offender(uuid, uuid, text) from public, anon, authenticated;
grant  execute on function public._av_check_repeat_offender(uuid, uuid, text) to service_role;

-- 2) log_av_event: llama al chequeo tras notificar, en eventos critical --------------------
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
    perform public._av_check_repeat_offender(_uploader, _tenant, _reason);
  end if;
end
$fn$;
revoke execute on function public.log_av_event(text, text, text, text, uuid, uuid) from public, anon, authenticated;
grant  execute on function public.log_av_event(text, text, text, text, uuid, uuid) to service_role;
