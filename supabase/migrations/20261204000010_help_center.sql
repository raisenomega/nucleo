-- CENTRO DE AYUDA B3 · Backend del drawer anfitrión (tenant → desarrollo/superadmin). Persiste "Enviar"
-- en help_requests (NO confundir con el Soporte interno public.support_tickets, migr. 099). Saneo AUTORITATIVO en
-- servidor (no se confía en el cliente): quita control chars + override RTL (U+202A–202E), sin CR/LF en el
-- asunto (anti header-injection), topes de longitud, valida el tipo y la data-URL PNG de la captura.
-- Aislamiento de tenant: tenant_id + RLS; acceso SOLO vía RPCs security definer (revoke all a la tabla).
-- Incluye report_input_blocked (B2): el cliente reporta markup activo; el event_type lo FIJA el servidor
-- (whitelist) para que el cliente no forje eventos de Guardian.
begin;

-- NOTA: NO reusa public.support_tickets (módulo interno/portal de clientes, migración 099): ese es otro
-- bounded context (IT/RRHH/Ops, asignación, comentarios) y su RLS muestra todo a COO+. Este canal es
-- del drawer anfitrión → equipo de desarrollo; tabla propia para no filtrar entre contextos.
create table if not exists public.help_requests (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  kind text not null default 'question' check (kind in ('bug','question','idea')),
  subject text,
  body text,
  screenshot text,                                  -- data:image/png;base64,... (re-encodeado en cliente, sin metadata)
  status text not null default 'open' check (status in ('open','answered','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists help_requests_mine_idx on public.help_requests (tenant_id, user_id, created_at desc);

alter table public.help_requests enable row level security;
revoke all on public.help_requests from anon, authenticated;
-- Lectura directa solo para superadmin (observabilidad); el tenant lee vía RPC. Escritura solo definer.
drop policy if exists help_requests_superadmin on public.help_requests;
create policy help_requests_superadmin on public.help_requests for select using (public.is_superadmin());

-- Saneo servidor (espejo de support-sanitize.ts). NOTA: \u0000 no es representable en text de Postgres
-- (PostgREST lo rechaza antes), por eso la clase arranca en \u0001.
create or replace function public._help_clean(p_text text, p_max int, p_subject boolean)
returns text language sql immutable set search_path to 'public' as $$
  select left(
    case when p_subject
      then regexp_replace(
             regexp_replace(regexp_replace(coalesce(p_text,''),
               E'[\u0001-\u0008\u000b\u000c\u000e-\u001f\u007f‪-‮]', '', 'g'),
               E'[\r\n]+', ' ', 'g'),
             '\s{2,}', ' ', 'g')
      else regexp_replace(
             regexp_replace(regexp_replace(coalesce(p_text,''),
               E'[\u0001-\u0008\u000b\u000c\u000e-\u001f\u007f‪-‮]', '', 'g'),
               E'\r\n?', E'\n', 'g'),
             E'\n{4,}', E'\n\n\n', 'g')
    end, p_max);
$$;

-- Crea un ticket (authenticated). Saneo autoritativo + validación; fail-safe: no rechaza el reporte por
-- un tipo inválido (cae a 'question'); la captura inválida se descarta (queda null).
create or replace function public.help_request_create(p_kind text, p_subject text, p_body text, p_screenshot text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare _t uuid := public.current_tenant(); _id uuid;
  _kind text := case when p_kind in ('bug','question','idea') then p_kind else 'question' end;
  _subj text := ltrim(public._help_clean(p_subject, 150, true));
  _body text := public._help_clean(p_body, 5000, false);
  _shot text := case when p_screenshot is not null and left(p_screenshot, 22) = 'data:image/png;base64,'
                      and length(p_screenshot) <= 14000000 then p_screenshot else null end;
begin
  if _t is null or auth.uid() is null then raise exception 'No autorizado' using errcode='42501'; end if;
  if coalesce(trim(_body),'') = '' and _shot is null then raise exception 'ticket vacío'; end if;
  insert into public.help_requests(tenant_id, user_id, kind, subject, body, screenshot)
    values (_t, auth.uid(), _kind, nullif(_subj,''), nullif(_body,''), _shot)
    returning id into _id;
  return jsonb_build_object('ok', true, 'ticket_id', _id);
end $$;

-- Lista los tickets del propio usuario en su tenant (SIN screenshot: query ligera).
create or replace function public.help_request_list()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'kind', kind, 'subject', subject, 'status', status, 'created_at', created_at
    ) order by created_at desc), '[]'::jsonb)
  from public.help_requests
  where tenant_id = public.current_tenant() and user_id = auth.uid();
$$;

-- B2 · Reporta a Guardian un input con markup activo. event_type FIJADO por el servidor (whitelist).
create or replace function public.report_input_blocked(p_field text, p_sample text)
returns void language plpgsql security definer set search_path to 'public' as $$
declare _uid uuid := auth.uid();
begin
  if _uid is null then return; end if;
  insert into public.guardian_events(tenant_id, user_id, event_type, severity, metadata)
    values (public.current_tenant(), _uid, 'input_blocked', 'warning',
      jsonb_build_object('field', left(coalesce(p_field,''), 40), 'sample', left(coalesce(p_sample,''), 200),
        'summary', 'Markup activo bloqueado en un input de Soporte'));
end $$;

-- Amplía la whitelist de event_type para admitir 'input_blocked'. Lista COMPLETA vigente (309 + 311 + 312 + 313):
-- si se copia una lista parcial, el re-add viola filas existentes (ERROR 23514). Mantener en sync con migr. previas.
alter table public.guardian_events drop constraint if exists guardian_events_event_type_check;
alter table public.guardian_events add constraint guardian_events_event_type_check check (event_type in (
  'login_success','login_failed','logout','password_reset','password_change',
  'new_device','new_ip','brute_force_detected','rate_limit_exceeded',
  'suspicious_activity','rls_violation_attempt','role_change','permission_change',
  'sensitive_data_access','export_data','account_locked','account_unlocked',
  'mfa_enrolled','mfa_disabled','mfa_challenge_failed','hermes_drift','rls_audit_failed',
  'integrity_check_failed','orphan_detected','security_summary','demo_owner_login','demo_reset',
  'input_blocked'));

revoke all on function public._help_clean(text, int, boolean) from public, anon;
revoke all on function public.help_request_create(text, text, text, text) from public, anon;
revoke all on function public.help_request_list() from public, anon;
revoke all on function public.report_input_blocked(text, text) from public, anon;
grant execute on function public.help_request_create(text, text, text, text) to authenticated;
grant execute on function public.help_request_list() to authenticated;
grant execute on function public.report_input_blocked(text, text) to authenticated;

commit;
