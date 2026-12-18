-- FF-11d.1 · Capa 6, documento #5 Matriz de Segregacion de Funciones, PDF-first. Las 14 funciones clave y las
-- 10 reglas de conflicto COSO viven como constante de dominio (contenido del documento); esta tabla SOLO guarda
-- la ASIGNACION funcion->persona por tenant (estado actual, no periodico). El detector de conflictos es dominio
-- puro. Candado del add-on (forense_addon_active OR is_platform_subsidized). Gestionar = is_ceo_or_above.
-- Motor sellado NO se toca. current_tenant() (no current_tenant_id).
begin;

-- 1) Asignacion de cada funcion clave a una persona del equipo (una por funcion por tenant).
create table if not exists public.segregation_assignment (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  function_code text not null,
  person_id uuid references public.company_people(id) on delete cascade,
  person_name text,
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, function_code)
);
alter table public.segregation_assignment enable row level security;
drop policy if exists segregation_assignment_select on public.segregation_assignment;
create policy segregation_assignment_select on public.segregation_assignment
  for select to authenticated using (tenant_id = public.current_tenant());
revoke insert, update, delete on public.segregation_assignment from anon, authenticated;
create index if not exists segregation_assignment_tenant_idx on public.segregation_assignment (tenant_id);

-- 2) Asignar (o desasignar) una funcion. Gate is_ceo_or_above + add-on. person_id null = desasignar (borra fila).
create or replace function public.forense_segregation_set(
  p_function_code text, p_person_id uuid default null, p_person_name text default null)
returns text language plpgsql security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant();
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if not exists (select 1 from public.tenants where id = v_tenant and forense_addon_active) then
    raise exception 'ADDON_INACTIVE'; end if;
  if coalesce(p_function_code, '') = '' then raise exception 'BAD_INPUT'; end if;
  if p_person_id is null then
    delete from public.segregation_assignment where tenant_id = v_tenant and function_code = p_function_code;
    return 'unassigned';
  end if;
  insert into public.segregation_assignment (tenant_id, function_code, person_id, person_name, updated_by)
  values (v_tenant, p_function_code, p_person_id, nullif(p_person_name, ''), auth.uid())
  on conflict (tenant_id, function_code) do update
    set person_id = excluded.person_id, person_name = excluded.person_name,
        updated_by = excluded.updated_by, updated_at = now();
  return 'assigned';
end; $$;
revoke all on function public.forense_segregation_set(text, uuid, text) from public, anon;
grant execute on function public.forense_segregation_set(text, uuid, text) to authenticated;

-- 3) Lectura de las asignaciones (candado del add-on). La matriz y los conflictos los calcula el dominio.
create or replace function public.get_forense_segregation()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant(); v_active boolean; v_items jsonb;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  select forense_addon_active into v_active from public.tenants where id = v_tenant;
  if not (coalesce(v_active, false) or public.is_platform_subsidized(v_tenant)) then
    return jsonb_build_object('state','locked');
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('function_code', function_code, 'person_id', person_id, 'person_name', person_name)), '[]'::jsonb)
    into v_items from public.segregation_assignment where tenant_id = v_tenant;
  return jsonb_build_object('state','ok', 'can_act', public.is_ceo_or_above(), 'items', v_items);
end; $$;
revoke all on function public.get_forense_segregation() from public, anon;
grant execute on function public.get_forense_segregation() to authenticated;

commit;
