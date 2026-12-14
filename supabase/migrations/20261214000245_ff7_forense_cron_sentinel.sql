-- FF-7 (Slice 1) · AUTOMATIZACIÓN MENSUAL del Optimizer Fiscal Forense + vigilancia en SENTINEL.
--   Diseño: docs-nucleo (Optimizer Fiscal Forense) · patrón SENTINEL = docs-nucleo/SEGURIDAD-NUCLEO.md §2b/§5.
-- Dos piezas, NINGUNA toca el motor sellado (optimizer-run / overlay):
--   1) cron mensual optimizer_run_all_tenants(): el día 2 recorre los tenants con el add-on activo y asientos
--      POSTED del mes cerrado, y dispara (pg_net) el Edge optimizer-run. El trigger de 'ready' ya encadena
--      optimizer-observe (la bitácora). Reusa av_scan_auth (bearer service_role) + Vault optimizer_run_url.
--   2) check sentinel_forense_runs(): verifica que cada tenant que DEBÍA generar tenga su corrida 'ready' del mes.
--      passed = (faltantes = 0); si falla → _sentinel_alert('forense_run_failed',...) que notifica al super-admin
--      y deja la fila 🔴 en la pestaña Sentinel (la tabla lista todo scan_type, aparece sola, igual que orphan_check).
-- GOTCHA grants ([[anon-execute-fail-secure]]): fn nuevas SON anon por defecto → revoke explícito. Todo interno.

create extension if not exists pg_net;

-- ── (0) Ampliar CHECKs (preservando la definición VIVA — última redefinición) ────────────────────────────────
-- scan_type: definición viva en ..114 (incluye 'app_audit'); event_type: viva en ..313 (demo_mode). Completas + 1.
alter table public.sentinel_scans drop constraint if exists sentinel_scans_scan_type_check;
alter table public.sentinel_scans add constraint sentinel_scans_scan_type_check
  check (scan_type in ('rls_audit','gl_integrity','orphan_check','daily_summary','app_audit','forense_runs'));

alter table public.guardian_events drop constraint if exists guardian_events_event_type_check;
alter table public.guardian_events add constraint guardian_events_event_type_check check (
  event_type = any(array['login_success','login_failed','logout','password_reset','password_change',
    'new_device','new_ip','brute_force_detected','rate_limit_exceeded','suspicious_activity',
    'rls_violation_attempt','role_change','permission_change','sensitive_data_access','export_data',
    'account_locked','account_unlocked','rls_audit_failed','integrity_check_failed','orphan_detected','security_summary',
    'mfa_enrolled','mfa_disabled','mfa_challenge_failed','hermes_drift','demo_reset','demo_owner_login',
    'forense_run_failed']));

-- ── (1) Cron mensual: dispara el motor para cada tenant que DEBE generar (add-on + GL + BYOK + asientos del mes) ─
-- Conjunto "esperado" = exactamente la precondición de éxito del motor (optimizer_has_gl_for). Fail-open por tenant:
-- un fallo del disparo de uno NUNCA aborta el barrido de los demás. target = primer día del mes recién cerrado.
create or replace function public.optimizer_run_all_tenants()
returns jsonb language plpgsql security definer set search_path = public, net, vault as $fn$
declare _url text; _auth text; _target date; _period text; _year int; _month int; _fired int := 0; r record;
begin
  select decrypted_secret into _auth from vault.decrypted_secrets where name = 'av_scan_auth' limit 1;
  select decrypted_secret into _url  from vault.decrypted_secrets where name = 'optimizer_run_url' limit 1;
  if _url is null or _auth is null then
    return jsonb_build_object('fired', 0, 'note', 'vault_missing');
  end if;
  _target := (date_trunc('month', now()) - interval '1 month')::date;
  _period := to_char(_target, 'YYYY-MM-DD');
  _year := extract(year from _target)::int;
  _month := extract(month from _target)::int;
  for r in
    select t.id as tenant_id
    from public.tenants t
    join public.tenant_ai_config c on c.tenant_id = t.id
    where t.gl_enabled and t.forense_addon_active and c.ai_enabled = true
      and public.optimizer_has_gl_for(t.id, _year, _month) = true
  loop
    begin
      perform net.http_post(
        url     := _url,
        headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || _auth),
        body    := jsonb_build_object('tenant_id', r.tenant_id, 'period_month', _period)
      );
      _fired := _fired + 1;
    exception when others then
      null; -- fail-open: seguir con el resto
    end;
  end loop;
  return jsonb_build_object('fired', _fired, 'period_month', _period);
end $fn$;
revoke execute on function public.optimizer_run_all_tenants() from public, anon, authenticated;

-- ── (2) Check de SENTINEL: ¿generó cada tenant esperado su paquete 'ready' del mes cerrado? ──────────────────
create or replace function public.sentinel_forense_runs()
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare _target date; _year int; _month int; _expected int := 0; _produced int := 0;
  _missing jsonb := '[]'::jsonb; _score int; _passed boolean; _res jsonb; r record;
begin
  _target := (date_trunc('month', now()) - interval '1 month')::date;
  _year := extract(year from _target)::int;
  _month := extract(month from _target)::int;
  for r in
    select t.id as tenant_id, coalesce(t.display_name, t.legal_name, t.slug) as name
    from public.tenants t
    join public.tenant_ai_config c on c.tenant_id = t.id
    where t.gl_enabled and t.forense_addon_active and c.ai_enabled = true
      and public.optimizer_has_gl_for(t.id, _year, _month) = true
  loop
    _expected := _expected + 1;
    if exists (select 1 from public.optimizer_runs ru
        where ru.tenant_id = r.tenant_id and ru.period_month = _target and ru.status = 'ready') then
      _produced := _produced + 1;
    else
      _missing := _missing || jsonb_build_object('tenant_id', r.tenant_id, 'name', r.name);
    end if;
  end loop;
  _passed := (_expected - _produced) = 0;
  _score := case when _expected = 0 then 100 else round(100.0 * _produced / _expected) end;
  _res := jsonb_build_object('period_month', to_char(_target, 'YYYY-MM-DD'),
    'expected', _expected, 'produced', _produced, 'missing_count', _expected - _produced,
    'missing', _missing, 'passed', _passed);
  insert into public.sentinel_scans(scan_type, score, passed, results, issues_count)
    values('forense_runs', _score, _passed, _res, _expected - _produced);
  if not _passed then
    perform public._sentinel_alert('forense_run_failed', 'high',
      'Optimizer Forense: '||(_expected - _produced)||' tenant(s) sin paquete del mes',
      'No generaron su paquete '||to_char(_target, 'YYYY-MM')||': '||
        coalesce((select string_agg(m->>'name', ', ') from jsonb_array_elements(_missing) m), ''),
      _res);
  end if;
  return _res;
end $fn$;
revoke execute on function public.sentinel_forense_runs() from public, anon, authenticated;

-- ── (3) Scan manual desde el panel: sumar el tipo al dispatcher (botón opcional en UI = Slice 2) ──────────────
create or replace function public.run_sentinel_scan(p_type text)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
begin
  if not is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  return case p_type
    when 'rls_audit' then public.sentinel_rls_audit()
    when 'gl_integrity' then public.sentinel_gl_integrity()
    when 'orphan_check' then public.sentinel_orphan_check()
    when 'daily_summary' then public.sentinel_daily_summary()
    when 'forense_runs' then public.sentinel_forense_runs()
    else jsonb_build_object('error','tipo de scan inválido') end;
end $fn$;
revoke execute on function public.run_sentinel_scan(text) from public, anon;
grant  execute on function public.run_sentinel_scan(text) to authenticated;

-- ── (4) Crons: disparo mensual (día 2, 06:00) + verificación el mismo día (10:00, 4h de margen a la cadena IA) ─
select cron.schedule('forense-run-all',      '0 6 2 * *',  $c$select public.optimizer_run_all_tenants()$c$);
select cron.schedule('sentinel-forense-runs','0 10 2 * *', $c$select public.sentinel_forense_runs()$c$);
