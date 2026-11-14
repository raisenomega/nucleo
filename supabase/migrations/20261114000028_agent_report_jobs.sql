-- Informe de Junta · orquestación ASÍNCRONA de agentes por mesa, consolidación McKinsey.
-- El frontend crea el job, llama al Edge 1 vez por agente (1 agente = siempre bajo el límite),
-- guarda cada resultado en items (jsonb), y al final guarda la consolidación. La UI lo mira llenarse.
-- Solo dueño (is_ceo_or_above), tenant-scoped. items = [{agent_code, mesa, status, result_md}].

create table if not exists public.agent_report_jobs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid default current_tenant() references public.tenants(id) on delete cascade,
  title text not null,
  mesas text[] not null default '{}',
  status text not null default 'running',   -- running | consolidating | done | error
  items jsonb not null default '[]'::jsonb,  -- [{agent_code, mesa, status: pending|done|error, result_md}]
  consolidated_md text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.agent_report_jobs enable row level security;
drop policy if exists agent_report_owner on public.agent_report_jobs;
create policy agent_report_owner on public.agent_report_jobs for all
  using (public.is_ceo_or_above()) with check (public.is_ceo_or_above());

-- Crear job (dueño): recibe los agentes a consultar; arma items en pendiente.
create or replace function public.start_agent_report(p_title text, p_mesas text[], p_agents jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare _id uuid; _items jsonb;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_title is null or p_agents is null then raise exception 'BAD_INPUT'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'agent_code', a->>'agent_code', 'mesa', a->>'mesa', 'status', 'pending', 'result_md', null)), '[]'::jsonb)
  into _items from jsonb_array_elements(p_agents) a;
  insert into public.agent_report_jobs(tenant_id, title, mesas, status, items, created_by)
  values(current_tenant(), p_title, coalesce(p_mesas, '{}'), 'running', _items, auth.uid())
  returning id into _id;
  return _id;
end $$;
revoke all on function public.start_agent_report(text, text[], jsonb) from public, anon;
grant execute on function public.start_agent_report(text, text[], jsonb) to authenticated;

-- Parchear job (dueño): items y/o status y/o consolidado. Solo pisa lo que viene no-null.
create or replace function public.patch_agent_report(p_id uuid, p_items jsonb default null, p_status text default null, p_consolidated_md text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  update public.agent_report_jobs set
    items = coalesce(p_items, items),
    status = coalesce(p_status, status),
    consolidated_md = coalesce(p_consolidated_md, consolidated_md),
    updated_at = now()
  where id = p_id;
end $$;
revoke all on function public.patch_agent_report(uuid, jsonb, text, text) from public, anon;
grant execute on function public.patch_agent_report(uuid, jsonb, text, text) to authenticated;

-- Leer un job completo (dueño).
create or replace function public.get_agent_report(p_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _res jsonb;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  select jsonb_build_object('id', id, 'title', title, 'mesas', mesas, 'status', status,
    'items', items, 'consolidated_md', consolidated_md, 'created_at', created_at, 'updated_at', updated_at)
  into _res from public.agent_report_jobs where id = p_id;
  return coalesce(_res, '{}'::jsonb);
end $$;
revoke all on function public.get_agent_report(uuid) from public, anon;
grant execute on function public.get_agent_report(uuid) to authenticated;

-- Listar jobs recientes (dueño).
create or replace function public.list_agent_reports(p_limit int default 20)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _res jsonb;
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'title', title, 'status', status,
    'created_at', created_at) order by created_at desc), '[]'::jsonb)
  into _res from (select * from public.agent_report_jobs order by created_at desc limit greatest(1, p_limit)) j;
  return _res;
end $$;
revoke all on function public.list_agent_reports(int) from public, anon;
grant execute on function public.list_agent_reports(int) to authenticated;
