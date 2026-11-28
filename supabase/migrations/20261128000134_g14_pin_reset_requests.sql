-- G14 / Flujo "Olvidé mi PIN" con aprobación del CEO y traza en bitácora.
-- Raíz del feature (capa BD). El empleado que olvidó su PIN financiero solicita un restablecimiento;
-- la solicitud queda en la bitácora (audit_log, igual que log_accounting_access) con quién/cuándo/rol,
-- se notifica a CEO/COO/superadmin, y el CEO aprueba o rechaza. Al APROBAR se limpia el pin_hash del
-- solicitante → podrá crear un PIN nuevo (set_my_pin con pin_hash null no exige el PIN actual).
-- Todo escribe por RPC SECURITY DEFINER; la tabla no tiene policies de escritura directa.

begin;

create table if not exists public.pin_reset_requests (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null default public.current_tenant(),
  user_id     uuid not null,                       -- solicitante (auth.uid())
  status      text not null default 'pending' check (status in ('pending','approved','denied')),
  note        text,
  requested_at timestamptz not null default now(),
  resolved_by uuid,
  resolved_at timestamptz
);

alter table public.pin_reset_requests enable row level security;

-- Un solo pendiente por usuario (anti-spam).
create unique index if not exists pin_reset_one_pending
  on public.pin_reset_requests (tenant_id, user_id) where status = 'pending';

-- Lectura: el solicitante ve lo suyo; el CEO ve todo el tenant. Escritura: sólo las RPC DEFINER.
drop policy if exists prr_select on public.pin_reset_requests;
create policy prr_select on public.pin_reset_requests
  for select to authenticated
  using (tenant_id = public.current_tenant() and (user_id = auth.uid() or public.is_ceo_or_above()));

-- 1) El empleado pide restablecer su PIN.
create or replace function public.request_pin_reset(p_note text default null)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := public.current_tenant(); _uid uuid := auth.uid(); _rid uuid; _name text; _role text;
begin
  if _uid is null or _t is null then raise exception 'NO_SESSION'; end if;
  select id into _rid from public.pin_reset_requests
    where tenant_id=_t and user_id=_uid and status='pending' limit 1;
  if _rid is not null then return jsonb_build_object('status','pending','id',_rid,'reused',true); end if;
  insert into public.pin_reset_requests(tenant_id, user_id, note)
    values(_t,_uid,nullif(trim(p_note),'')) returning id into _rid;
  select full_name into _name from public.profiles where id=_uid;
  select role::text into _role from public.user_roles where tenant_id=_t and user_id=_uid limit 1;
  insert into public.audit_log(tenant_id,user_id,action,entity_type,entity_id,new_values,risk_level)
    values(_t,_uid,'pin_reset_requested','security_pin',_rid,
      jsonb_build_object('requester',coalesce(_name,'(sin nombre)'),'role',coalesce(_role,'?'),
                         'note',nullif(trim(p_note),'')),'high');
  insert into public.notifications(tenant_id,user_id,kind,title,body,entity_type,entity_id)
    select _t, ur.user_id, 'pin_reset_request', 'Solicitud de restablecimiento de PIN',
      coalesce(_name,'Un empleado')||' ('||coalesce(_role,'?')||') pidió restablecer su PIN financiero',
      'security_pin', _rid
    from public.user_roles ur where ur.tenant_id=_t and ur.role in ('ceo','coo','superadmin');
  return jsonb_build_object('status','pending','id',_rid,'reused',false);
end $function$;

-- 2) El CEO aprueba o rechaza. Aprobar limpia el pin_hash del solicitante.
create or replace function public.resolve_pin_reset(p_request_id uuid, p_approve boolean)
 returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $function$
declare _t uuid := public.current_tenant(); _req public.pin_reset_requests%rowtype; _name text;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  select * into _req from public.pin_reset_requests where id=p_request_id and tenant_id=_t for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if _req.status <> 'pending' then return jsonb_build_object('status',_req.status,'already',true); end if;
  update public.pin_reset_requests
    set status = case when p_approve then 'approved' else 'denied' end,
        resolved_by = auth.uid(), resolved_at = now()
    where id=p_request_id;
  if p_approve then
    update public.profiles set pin_hash=null, pin_must_change=false, pin_fail_count=0, pin_locked_until=null
      where id=_req.user_id and tenant_id=_t;
  end if;
  select full_name into _name from public.profiles where id=_req.user_id;
  insert into public.audit_log(tenant_id,user_id,action,entity_type,entity_id,new_values,risk_level)
    values(_t, auth.uid(), case when p_approve then 'pin_reset_approved' else 'pin_reset_denied' end,
      'security_pin', p_request_id,
      jsonb_build_object('requester',coalesce(_name,'?'),'requester_id',_req.user_id,'approver',auth.uid()),'high');
  insert into public.notifications(tenant_id,user_id,kind,title,body,entity_type,entity_id)
    values(_t,_req.user_id,'pin_reset_resolved',
      case when p_approve then 'PIN restablecido' else 'Solicitud de PIN rechazada' end,
      case when p_approve then 'Un administrador aprobó tu solicitud. Entra a un área financiera y crea tu nuevo PIN.'
                           else 'Tu solicitud de restablecimiento de PIN fue rechazada.' end,
      'security_pin', p_request_id);
  return jsonb_build_object('status', case when p_approve then 'approved' else 'denied' end);
end $function$;

-- 3) Lista enriquecida (nombre + rol) para el panel del CEO.
create or replace function public.get_pin_reset_requests()
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', r.id, 'user_id', r.user_id, 'name', p.full_name,
    'role', (select ur.role::text from public.user_roles ur
               where ur.tenant_id=r.tenant_id and ur.user_id=r.user_id limit 1),
    'status', r.status, 'note', r.note, 'requested_at', r.requested_at, 'resolved_at', r.resolved_at
  ) order by r.requested_at desc), '[]'::jsonb)
  from public.pin_reset_requests r
  left join public.profiles p on p.id = r.user_id
  where r.tenant_id = public.current_tenant() and public.is_ceo_or_above()
    and (r.status='pending' or r.requested_at > now() - interval '30 days');
$function$;

revoke all on function public.request_pin_reset(text) from public;
revoke all on function public.resolve_pin_reset(uuid, boolean) from public;
revoke all on function public.get_pin_reset_requests() from public;
grant execute on function public.request_pin_reset(text) to authenticated;
grant execute on function public.resolve_pin_reset(uuid, boolean) to authenticated;
grant execute on function public.get_pin_reset_requests() to authenticated;

commit;
