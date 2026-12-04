-- CENTRO DE AYUDA R3 · Pasos / seguimiento del caso (panel derecho, lado DEV).
-- Convierte el ticket en un seguimiento estilo CRM: secuencia ordenada de pasos, con estado
-- (todo/doing/done) y asignacion a un miembro del equipo (superadmin). SOLO lado desarrollo:
-- RLS select solo superadmin, escritura via RPCs definer guard is_superadmin; el tenant NUNCA ve esto.
begin;

create table if not exists public.help_request_steps (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.help_requests(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  title text not null,
  assignee_id uuid references auth.users(id) on delete set null,
  status text not null default 'todo' check (status in ('todo','doing','done')),
  position int not null default 0,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists help_request_steps_req_idx on public.help_request_steps (request_id, position);

alter table public.help_request_steps enable row level security;
revoke all on public.help_request_steps from anon, authenticated;
drop policy if exists help_request_steps_superadmin on public.help_request_steps;
create policy help_request_steps_superadmin on public.help_request_steps for select using (public.is_superadmin());

-- Lista los pasos de un ticket con el nombre del asignado.
create or replace function public.help_steps_list(p_request_id uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', s.id, 'title', s.title, 'status', s.status, 'position', s.position,
      'assignee_id', s.assignee_id, 'assignee_name', p.full_name
    ) order by s.position, s.created_at)
    from public.help_request_steps s left join public.profiles p on p.id = s.assignee_id
    where s.request_id = p_request_id), '[]'::jsonb);
end $$;

-- Agrega un paso al final de la secuencia (position = max+1). tenant_id lo toma del request.
create or replace function public.help_step_add(p_request_id uuid, p_title text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare _tid uuid; _title text := left(btrim(coalesce(p_title,'')), 200); _pos int;
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  if _title = '' then raise exception 'paso vacio'; end if;
  select tenant_id into _tid from public.help_requests where id = p_request_id;
  if not found then raise exception 'ticket no existe' using errcode='42501'; end if;
  select coalesce(max(position),0)+1 into _pos from public.help_request_steps where request_id = p_request_id;
  insert into public.help_request_steps(request_id, tenant_id, title, position) values (p_request_id, _tid, _title, _pos);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.help_step_set_status(p_step_id uuid, p_status text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  if p_status not in ('todo','doing','done') then raise exception 'estado invalido'; end if;
  update public.help_request_steps set status = p_status, updated_at = now() where id = p_step_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.help_step_assign(p_step_id uuid, p_assignee uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  update public.help_request_steps set assignee_id = p_assignee, updated_at = now() where id = p_step_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.help_step_remove(p_step_id uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  delete from public.help_request_steps where id = p_step_id;
  return jsonb_build_object('ok', true);
end $$;

-- Equipo DEV asignable: usuarios con rol superadmin (dedup por si tienen el rol en varios tenants).
create or replace function public.help_admin_devs()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', full_name) order by full_name)
    from (select distinct p.id, p.full_name from public.user_roles ur
          join public.profiles p on p.id = ur.user_id where ur.role = 'superadmin') d), '[]'::jsonb);
end $$;

revoke all on function public.help_steps_list(uuid) from public, anon;
revoke all on function public.help_step_add(uuid, text) from public, anon;
revoke all on function public.help_step_set_status(uuid, text) from public, anon;
revoke all on function public.help_step_assign(uuid, uuid) from public, anon;
revoke all on function public.help_step_remove(uuid) from public, anon;
revoke all on function public.help_admin_devs() from public, anon;
grant execute on function public.help_steps_list(uuid) to authenticated;
grant execute on function public.help_step_add(uuid, text) to authenticated;
grant execute on function public.help_step_set_status(uuid, text) to authenticated;
grant execute on function public.help_step_assign(uuid, uuid) to authenticated;
grant execute on function public.help_step_remove(uuid) to authenticated;
grant execute on function public.help_admin_devs() to authenticated;

commit;
