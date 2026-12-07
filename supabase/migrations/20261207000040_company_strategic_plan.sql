-- /company-values · Plan Estratégico en Una Página (OPSP). UNA fila por tenant con el plan completo en
-- jsonb (claves 'equipo' y 'proceso'). Lo llena el CEO; rige a TODOS los empleados (agentes + humanos),
-- por eso vive en BD (no en el navegador): un agente puede consultarlo. Aislamiento intacto (tenant_id + RLS).

create table if not exists public.company_strategic_plan (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

alter table public.company_strategic_plan enable row level security;

create policy csp_tenant_select on public.company_strategic_plan
  for select to authenticated using ( tenant_id = public.current_tenant() );
create policy csp_tenant_write on public.company_strategic_plan
  for all to authenticated
  using ( tenant_id = public.current_tenant() )
  with check ( tenant_id = public.current_tenant() );

-- Lectura del plan del tenant del JWT (nunca otro tenant). {} si aún no existe.
create or replace function public.get_my_strategic_plan()
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select coalesce(
    (select data from public.company_strategic_plan where tenant_id = public.current_tenant()),
    '{}'::jsonb);
$function$;

-- Upsert del plan completo (merge en cliente). Escopado al tenant del JWT; nunca cruza tenants.
create or replace function public.save_my_strategic_plan(p_data jsonb)
 returns void language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := public.current_tenant();
begin
  if _t is null then return; end if;
  insert into public.company_strategic_plan (tenant_id, data, updated_at, updated_by)
  values (_t, coalesce(p_data, '{}'::jsonb), now(), auth.uid())
  on conflict (tenant_id) do update
    set data = excluded.data, updated_at = now(), updated_by = auth.uid();
end $function$;

grant execute on function public.get_my_strategic_plan() to authenticated;
grant execute on function public.save_my_strategic_plan(jsonb) to authenticated;
