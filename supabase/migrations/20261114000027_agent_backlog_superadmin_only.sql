-- Agent Backlog: restringir a SUPERADMIN (plataforma) ÚNICAMENTE. Ningún tenant ni su ceo debe verlo.
-- Cambia el guard de is_ceo_or_above → is_superadmin en lectura, cambio de estado y la policy.
-- (get_agent_backlog_digest se queda tenant-safe sin guard de rol: el PROPIO agente lee lo suyo.)

drop policy if exists agent_backlog_owner on public.agent_backlog;
drop policy if exists agent_backlog_platform on public.agent_backlog;
create policy agent_backlog_platform on public.agent_backlog for all
  using (public.is_superadmin()) with check (public.is_superadmin());

create or replace function public.get_agent_backlog(p_status text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare _res jsonb;
begin
  if not public.is_superadmin() then raise exception 'NOT_AUTHORIZED'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'agent_code', agent_code, 'category', category, 'severity', severity, 'scope', scope,
    'title', title, 'task_context', task_context, 'precedent', precedent, 'location', location,
    'proposed_fix', proposed_fix, 'wish', wish, 'status', status, 'source', source,
    'seen_count', seen_count, 'tenant_id', tenant_id, 'created_at', created_at, 'updated_at', updated_at)
    order by case severity when 'high' then 0 when 'medium' then 1 else 2 end, updated_at desc), '[]'::jsonb)
  into _res from public.agent_backlog where (p_status is null or status = p_status);
  return _res;
end $$;

create or replace function public.set_agent_backlog_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_superadmin() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_status not in ('pendiente','en_revision','fix_sometido','solucionado','cerrado') then raise exception 'BAD_STATUS'; end if;
  update public.agent_backlog set status = p_status, updated_at = now(),
    resolved_at = case when p_status in ('solucionado','cerrado') then now() else null end,
    resolved_by = case when p_status in ('solucionado','cerrado') then auth.uid() else null end
  where id = p_id;
end $$;
