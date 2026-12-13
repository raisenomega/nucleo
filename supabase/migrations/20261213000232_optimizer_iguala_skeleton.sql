-- FF-5 · Esqueleto IGUALA. Paquete mensual BLOQUEADO + entitlement por (tenant, mes).
-- optimizer_runs = el paquete que el motor (FF-6) genera y guarda LOCKED; optimizer_entitlements =
-- el desbloqueo por mes (lo voltea el webhook de plataforma, FF-9). Lectura por tenant (RLS); escritura
-- del run SOLO service_role (background, tenant explícito, NUNCA current_tenant()). Runs aún placeholder.

create table if not exists public.optimizer_runs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  period_month date not null,
  status text not null default 'pending' check (status in ('pending','ready','failed')),
  package jsonb,
  provenance jsonb,
  ai_cost_usd numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, period_month)
);
create table if not exists public.optimizer_entitlements (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  period_month date not null,
  status text not null default 'locked' check (status in ('locked','unlocked')),
  source text,
  unlocked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (tenant_id, period_month)
);
alter table public.optimizer_runs enable row level security;
alter table public.optimizer_entitlements enable row level security;
drop policy if exists optimizer_runs_read on public.optimizer_runs;
create policy optimizer_runs_read on public.optimizer_runs for select using (tenant_id = public.current_tenant());
drop policy if exists optimizer_entitlements_read on public.optimizer_entitlements;
create policy optimizer_entitlements_read on public.optimizer_entitlements for select using (tenant_id = public.current_tenant());

-- Feed mensual: meses desde el GL activo (mín. asiento posted) hasta el mes corriente (cap 36), con estado.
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
    'unlocked', coalesce(e.status = 'unlocked', false)
  ) order by months.m desc), '[]'::jsonb)
  from months
  left join public.optimizer_runs r on r.tenant_id = public.current_tenant() and r.period_month = months.m
  left join public.optimizer_entitlements e on e.tenant_id = public.current_tenant() and e.period_month = months.m;
$$;
revoke all on function public.get_optimizer_months() from public, anon;
grant execute on function public.get_optimizer_months() to authenticated;

-- Escritura del run: SOLO background service_role (tenant explícito). Molde storage-av-scan.
create or replace function public.optimizer_patch_run(
  p_tenant_id uuid, p_period_month date, p_status text, p_package jsonb default null, p_provenance jsonb default null
) returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.optimizer_runs (tenant_id, period_month, status, package, provenance, updated_at)
  values (p_tenant_id, p_period_month, p_status, p_package, p_provenance, now())
  on conflict (tenant_id, period_month) do update
    set status = excluded.status, package = excluded.package,
        provenance = excluded.provenance, updated_at = now();
end; $$;
revoke all on function public.optimizer_patch_run(uuid, date, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.optimizer_patch_run(uuid, date, text, jsonb, jsonb) to service_role;
