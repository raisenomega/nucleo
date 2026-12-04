-- CENTRO DE AYUDA R1 · Hilo de respuesta (tenant <-> equipo de desarrollo/superadmin).
-- Agrega help_request_messages: cada respuesta es una burbuja con su autor (rol fijado por el servidor,
-- 'tenant' o 'dev' segun is_superadmin()) = bitacora forense del caso. Aislamiento de tenant: tenant_id + RLS;
-- lectura directa solo superadmin, todo lo demas via RPCs security definer (revoke all a la tabla).
-- NO confundir con public.support_tickets (soporte interno, migr. 099): otro bounded context.
begin;

create table if not exists public.help_request_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.help_requests(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  author_id uuid not null default auth.uid(),
  author_role text not null check (author_role in ('tenant','dev')),
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists help_request_messages_thread_idx on public.help_request_messages (request_id, created_at);

alter table public.help_request_messages enable row level security;
revoke all on public.help_request_messages from anon, authenticated;
drop policy if exists help_request_messages_superadmin on public.help_request_messages;
create policy help_request_messages_superadmin on public.help_request_messages for select using (public.is_superadmin());

-- Lista para la consola superadmin: todos los tickets con el nombre del tenant (badge de origen).
create or replace function public.help_request_admin_list()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', hr.id, 'tenant_id', hr.tenant_id, 'tenant_name', tn.legal_name,
      'kind', hr.kind, 'subject', hr.subject, 'status', hr.status, 'created_at', hr.created_at
    ) order by hr.created_at desc)
    from public.help_requests hr join public.tenants tn on tn.id = hr.tenant_id), '[]'::jsonb);
end $$;

-- Hilo de un ticket (request + burbujas). Autorizado: superadmin, o el dueno del ticket en su tenant.
create or replace function public.help_request_thread(p_request_id uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare _r record;
begin
  select hr.*, tn.legal_name as tenant_name into _r
    from public.help_requests hr join public.tenants tn on tn.id = hr.tenant_id
    where hr.id = p_request_id;
  if not found then raise exception 'ticket no existe' using errcode='42501'; end if;
  if not public.is_superadmin()
     and not (_r.tenant_id = public.current_tenant() and _r.user_id = auth.uid()) then
    raise exception 'No autorizado' using errcode='42501';
  end if;
  return jsonb_build_object(
    'id', _r.id, 'kind', _r.kind, 'subject', _r.subject, 'body', _r.body,
    'screenshot', _r.screenshot, 'status', _r.status, 'created_at', _r.created_at,
    'tenant_name', _r.tenant_name,
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', m.id, 'author_role', m.author_role, 'body', m.body, 'created_at', m.created_at
      ) order by m.created_at)
      from public.help_request_messages m where m.request_id = p_request_id), '[]'::jsonb));
end $$;

-- Responde: rol FIJADO por el servidor. Dev -> status 'answered'; tenant -> reabre a 'open'.
create or replace function public.help_request_reply(p_request_id uuid, p_body text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare _r record; _role text; _body text := public._help_clean(p_body, 5000, false);
begin
  if coalesce(trim(_body),'') = '' then raise exception 'respuesta vacia'; end if;
  select tenant_id, user_id into _r from public.help_requests where id = p_request_id;
  if not found then raise exception 'ticket no existe' using errcode='42501'; end if;
  if public.is_superadmin() then _role := 'dev';
  elsif _r.tenant_id = public.current_tenant() and _r.user_id = auth.uid() then _role := 'tenant';
  else raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.help_request_messages(request_id, tenant_id, author_id, author_role, body)
    values (p_request_id, _r.tenant_id, auth.uid(), _role, _body);
  update public.help_requests
    set status = case when _role = 'dev' then 'answered' else 'open' end, updated_at = now()
    where id = p_request_id;
  return jsonb_build_object('ok', true);
end $$;

-- Cambia estado. Superadmin: cualquiera. Tenant: solo cerrar su propio ticket.
create or replace function public.help_request_set_status(p_request_id uuid, p_status text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if p_status not in ('open','answered','closed') then raise exception 'estado invalido'; end if;
  if not public.is_superadmin() then
    perform 1 from public.help_requests
      where id = p_request_id and tenant_id = public.current_tenant() and user_id = auth.uid();
    if not found or p_status <> 'closed' then raise exception 'No autorizado' using errcode='42501'; end if;
  end if;
  update public.help_requests set status = p_status, updated_at = now() where id = p_request_id;
  return jsonb_build_object('ok', true, 'status', p_status);
end $$;

revoke all on function public.help_request_admin_list() from public, anon;
revoke all on function public.help_request_thread(uuid) from public, anon;
revoke all on function public.help_request_reply(uuid, text) from public, anon;
revoke all on function public.help_request_set_status(uuid, text) from public, anon;
grant execute on function public.help_request_admin_list() to authenticated;
grant execute on function public.help_request_thread(uuid) to authenticated;
grant execute on function public.help_request_reply(uuid, text) to authenticated;
grant execute on function public.help_request_set_status(uuid, text) to authenticated;

commit;
