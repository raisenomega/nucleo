-- ============================================================================
-- SENTINEL · scan `app_audit`: re-mide los puntos PROGRAMÁTICOS de la auditoría 12-vectores
--   (docs-nucleo/AUDIT-SEGURIDAD-12.md §7) y los deja en sentinel_scans para el panel /security.
--
-- MODO INFORMATIVO (decisión Fase 1, 2026-11-27): SÓLO el chequeo de RLS gatea `passed` — es la
--   única señal limpia (verificada 0/175 en vivo). La superficie anon (G1 residual, F2) y la
--   cobertura de `quantity>0` (F1) se REPORTAN como métricas y sólo ALERTAN por DERIVA (si la
--   superficie anon CRECE vs. el último scan). Motivo: hay anon intencionales (checkout/applicant/
--   marketing) y negativos legítimos (notas de crédito en invoice_line_items); gatearlos a ciegas
--   daría falso-rojo. Para endurecerlos hace falta curar el allowlist (deuda S4, alto riesgo).
-- Idempotente (create or replace / drop-if-exists / cron upsert). Todo superadmin/cron → sin anon.
-- ============================================================================

-- 1) Ampliar el CHECK de scan_type con 'app_audit' (superset del anterior → filas existentes OK).
alter table public.sentinel_scans drop constraint if exists sentinel_scans_scan_type_check;
alter table public.sentinel_scans add constraint sentinel_scans_scan_type_check
  check (scan_type in ('rls_audit','gl_integrity','orphan_check','daily_summary','app_audit'));

-- 2) La función del scan.
create or replace function public.sentinel_app_audit()
 returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
declare
  _rls_missing text[]; _anon_n int; _qty_missing text[]; _prev_anon int;
  _score int; _passed boolean; _res jsonb;
begin
  -- gate superadmin; el cron (sin JWT) pasa.
  if nullif(current_setting('request.jwt.claims', true),'') is not null and public.is_superadmin() is not true then
    raise exception 'No autorizado' using errcode='42501';
  end if;

  -- #2 RLS (GATEA): tablas con tenant_id/user_id y rowsecurity=false → debe ser 0.
  select coalesce(array_agg(cl.relname order by cl.relname),'{}') into _rls_missing
    from pg_class cl join pg_namespace n on n.oid=cl.relnamespace
    where n.nspname='public' and cl.relkind='r' and not cl.relrowsecurity
      and exists (select 1 from information_schema.columns c
        where c.table_schema='public' and c.table_name=cl.relname and c.column_name in ('tenant_id','user_id'));

  -- #1/#3 superficie anon (INFORMATIVO): funciones ejecutables por anon fuera del set público.
  select count(*) into _anon_n
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and has_function_privilege('anon', p.oid, 'EXECUTE')
      and p.proname !~ '^_public_' and p.proname !~ '^get_public_'
      and p.proname not in ('log_login_failed','check_ip_allowed');

  -- #5 cobertura quantity>0 (INFORMATIVO): tablas con columna quantity sin CHECK >0.
  select coalesce(array_agg(c.table_name order by c.table_name),'{}') into _qty_missing
    from information_schema.columns c
    where c.table_schema='public' and c.column_name='quantity'
      and not exists (select 1 from pg_constraint con
        join pg_class cl on cl.oid=con.conrelid
        join pg_namespace ns on ns.oid=cl.relnamespace
        where ns.nspname='public' and cl.relname=c.table_name and con.contype='c'
          and pg_get_constraintdef(con.oid) ilike '%quantity%>%0%');

  _passed := (array_length(_rls_missing,1) is null);
  _score  := case when _passed then 100 else 0 end;
  _res := jsonb_build_object(
    'rls_missing', to_jsonb(_rls_missing),
    'anon_surface_count', _anon_n,
    'qty_uncovered', to_jsonb(_qty_missing),
    'passed', _passed, 'score', _score,
    'note', 'anon_surface_count y qty_uncovered son INFORMATIVOS (hay intencionales); sólo RLS gatea; anon alerta por deriva');

  -- deriva de la superficie anon vs. el último app_audit.
  select (results->>'anon_surface_count')::int into _prev_anon
    from public.sentinel_scans where scan_type='app_audit' order by scanned_at desc limit 1;

  insert into public.sentinel_scans(scan_type,score,passed,results,issues_count)
    values('app_audit',_score,_passed,_res, coalesce(array_length(_rls_missing,1),0));

  if not _passed then
    perform public._sentinel_alert('rls_audit_failed','critical',
      'App-audit: RLS roto ('||coalesce(array_length(_rls_missing,1),0)||' tablas)',
      'Tablas scoped sin RLS: '||array_to_string(_rls_missing,', '), _res);
  elsif _prev_anon is not null and _anon_n > _prev_anon then
    perform public._sentinel_alert('integrity_check_failed','warning',
      'App-audit: superficie anon CRECIÓ ('||_prev_anon||'→'||_anon_n||')',
      'Aparecieron funciones nuevas ejecutables por anon fuera del set público — revisar G1/S4.', _res);
  end if;
  return _res;
end $fn$;

-- 3) Enganchar a run_sentinel_scan (manual, superadmin). create-or-replace conserva los grants.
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
    when 'app_audit' then public.sentinel_app_audit()
    else jsonb_build_object('error','tipo de scan inválido') end;
end $fn$;

-- 4) Grants explícitos (gotcha anon-execute: por-función) + cron semanal.
revoke execute on function public.sentinel_app_audit() from public, anon;
select cron.schedule('sentinel-app-audit', '15 4 * * 0', $c$select public.sentinel_app_audit()$c$);
