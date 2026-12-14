-- SUBSIDIA-PLATAFORMA · Allowlist de tenants cuyos costos absorbe la plataforma (regla dura, platform-wide).
-- El tenant se comporta como si pagara, SIN afectar a los demás (quien no está en la lista, default = no-subsidiado).
-- Diseño: una fila subsidia TODOS los meses (pasados y futuros) sin insertar entitlements por mes. El desbloqueo
-- del Optimizer se calcula: unlocked = (entitlement unlocked) OR is_platform_subsidized(tenant). El INSERT del
-- tenant subsidiado va como SQL admin aparte (no en la migración), para no hornear UUID en el schema.

create table if not exists public.platform_subsidies (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now()
);
-- Tabla admin: ningún tenant la lee directo. Solo is_platform_subsidized (definer) y service_role.
alter table public.platform_subsidies enable row level security;
revoke all on public.platform_subsidies from anon, authenticated;
grant all on public.platform_subsidies to service_role;

-- Helper: ¿este tenant está subsidiado? DEFINER para leer el allowlist sin exponerlo al caller.
create or replace function public.is_platform_subsidized(p_tenant uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.platform_subsidies s where s.tenant_id = p_tenant);
$$;
revoke all on function public.is_platform_subsidized(uuid) from public, anon;
grant execute on function public.is_platform_subsidized(uuid) to authenticated, service_role;

-- Feed mensual: OR-in la subsidia en 'unlocked'. (Resto idéntico a ..232.)
create or replace function public.get_optimizer_months()
returns jsonb language sql stable set search_path = public as $$
  with b as (
    select min(make_date(period_year, period_month, 1)) as raw_lo
    from public.journal_entries
    where tenant_id = public.current_tenant() and status = 'posted'
  ),
  bb as (
    select case when raw_lo is null then null
                else greatest(raw_lo, (date_trunc('month', current_date) - interval '35 months')::date) end as lo,
           case when raw_lo is null then null else date_trunc('month', current_date)::date end as hi
    from b
  ),
  months as (
    select g.m::date as m from bb, lateral generate_series(bb.lo, bb.hi, interval '1 month') as g(m)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'month', to_char(months.m, 'YYYY-MM-DD'),
    'hasRun', r.id is not null,
    'status', coalesce(r.status, 'pending'),
    'unlocked', (coalesce(e.status = 'unlocked', false) or public.is_platform_subsidized(public.current_tenant()))
  ) order by months.m desc), '[]'::jsonb)
  from months
  left join public.optimizer_runs r on r.tenant_id = public.current_tenant() and r.period_month = months.m
  left join public.optimizer_entitlements e on e.tenant_id = public.current_tenant() and e.period_month = months.m;
$$;
revoke all on function public.get_optimizer_months() from public, anon;
grant execute on function public.get_optimizer_months() to authenticated;

-- Lectura del paquete: OR-in la subsidia en el gate de desbloqueo. (Resto idéntico a ..238.)
create or replace function public.get_optimizer_package(p_period_month date)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_run public.optimizer_runs%rowtype;
  v_unlocked boolean;
begin
  if v_tenant is null then
    return jsonb_build_object('state', 'none');
  end if;
  select * into v_run from public.optimizer_runs
    where tenant_id = v_tenant and period_month = p_period_month;
  if not found or v_run.status <> 'ready' or v_run.package is null then
    return jsonb_build_object('state', 'none');
  end if;
  select coalesce(e.status = 'unlocked', false) into v_unlocked
    from public.optimizer_entitlements e
    where e.tenant_id = v_tenant and e.period_month = p_period_month;
  if coalesce(v_unlocked, false) or public.is_platform_subsidized(v_tenant) then
    return jsonb_build_object(
      'state', 'unlocked',
      'period', to_char(v_run.period_month, 'YYYY-MM-DD'),
      'package', v_run.package,
      'provenance', v_run.provenance,
      'generated_at', v_run.updated_at
    );
  end if;
  return jsonb_build_object(
    'state', 'locked',
    'period', to_char(v_run.period_month, 'YYYY-MM-DD'),
    'teaser', jsonb_build_object(
      'section_count', 3,
      'deductions_analyzed', coalesce((v_run.package->'data_snapshot'->>'deductions_count')::int, 0),
      'mode', coalesce(v_run.package->>'mode', ''),
      'generated_at', v_run.updated_at
    )
  );
end; $$;
revoke all on function public.get_optimizer_package(date) from public, anon;
grant execute on function public.get_optimizer_package(date) to authenticated;
