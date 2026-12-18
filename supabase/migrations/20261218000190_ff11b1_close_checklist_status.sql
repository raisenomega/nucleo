-- FF-11b.1 · Capa 6, documento #3 Lista de Cierre de Mes (PDF-first). La plantilla canonica de 46 tareas /
-- 10 fases vive como constante de dominio (contenido del documento); esta tabla SOLO guarda el ESTADO por
-- (tenant, periodo, task_code). Candado del add-on (forense_addon_active OR is_platform_subsidized). Gestionar
-- = is_ceo_or_above. Motor sellado NO se toca. current_tenant() (no current_tenant_id).
begin;

-- 1) Estado por tarea del checklist de cierre (delta sobre la plantilla canonica del dominio).
create table if not exists public.close_checklist_status (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  period_month date not null,
  task_code text not null,
  status text not null default 'pending' check (status in ('pending','in_progress','done','blocked','na')),
  note text,
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, period_month, task_code)
);
alter table public.close_checklist_status enable row level security;
drop policy if exists close_checklist_status_select on public.close_checklist_status;
create policy close_checklist_status_select on public.close_checklist_status
  for select to authenticated using (tenant_id = public.current_tenant());
revoke insert, update, delete on public.close_checklist_status from anon, authenticated;
create index if not exists close_checklist_status_tenant_idx on public.close_checklist_status (tenant_id, period_month);

-- 2) Fijar el estado de una tarea del cierre (humano). Gate is_ceo_or_above + add-on activo. Upsert por tarea.
create or replace function public.forense_close_task_set(
  p_period_month date, p_task_code text, p_status text, p_note text default null)
returns text language plpgsql security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant();
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if not exists (select 1 from public.tenants where id = v_tenant and forense_addon_active) then
    raise exception 'ADDON_INACTIVE'; end if;
  if p_period_month is null or coalesce(p_task_code, '') = '' then raise exception 'BAD_INPUT'; end if;
  if p_status not in ('pending','in_progress','done','blocked','na') then raise exception 'BAD_STATUS'; end if;
  insert into public.close_checklist_status (tenant_id, period_month, task_code, status, note, updated_by)
  values (v_tenant, p_period_month, p_task_code, p_status, nullif(p_note, ''), auth.uid())
  on conflict (tenant_id, period_month, task_code) do update
    set status = excluded.status, note = excluded.note, updated_by = excluded.updated_by, updated_at = now();
  return p_status;
end; $$;
revoke all on function public.forense_close_task_set(date, text, text, text) from public, anon;
grant execute on function public.forense_close_task_set(date, text, text, text) to authenticated;

-- 3) Lectura del estado del cierre del periodo (candado del add-on). La plantilla la pinta el dominio.
create or replace function public.get_forense_close_status(p_period_month date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant(); v_active boolean; v_items jsonb;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  if p_period_month is null then return jsonb_build_object('state','none'); end if;
  select forense_addon_active into v_active from public.tenants where id = v_tenant;
  if not (coalesce(v_active, false) or public.is_platform_subsidized(v_tenant)) then
    return jsonb_build_object('state','locked');
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('task_code', task_code, 'status', status, 'note', note)), '[]'::jsonb)
    into v_items from public.close_checklist_status
    where tenant_id = v_tenant and period_month = p_period_month;
  return jsonb_build_object('state','ok', 'can_act', public.is_ceo_or_above(), 'items', v_items);
end; $$;
revoke all on function public.get_forense_close_status(date) from public, anon;
grant execute on function public.get_forense_close_status(date) to authenticated;

commit;
