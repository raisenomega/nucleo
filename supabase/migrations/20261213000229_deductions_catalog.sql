-- FF-4 · Catálogo de deducciones (fundación de datos legal-first). Patrón fiscal_incentives:
-- tenant_id null = catálogo global; tenant_id set = deducción propia del tenant. RLS: global + propio.
-- Dato legal-first: cada fila con cita de estatuto + last_verified_date; el agente SURFACEA y cita,
-- NUNCA inventa la ley; elegibilidad y radicación las confirma el CPA. Seed en archivos aparte (..230/..231).

create table if not exists public.deductions_catalog (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references public.tenants(id),
  code text unique not null,
  jurisdiction text not null check (jurisdiction in ('federal','pr','mx','co','rd','cl','pe','ar','br','cr','pa')),
  category text not null check (category in ('deduction','credit','exemption','deferral','restructuring','timing')),
  title text not null,
  short_description text not null,
  statute_citation text not null,
  sub_section text,
  year_enacted int,
  year_sunset int,
  typical_savings_min_usd numeric,
  typical_savings_max_usd numeric,
  typical_savings_formula text,
  eligibility_criteria jsonb not null,
  documentation_required text[] not null,
  risk_level text not null check (risk_level in ('conservative','moderate','aggressive','gray_zone','rejected')),
  audit_defense_rate_pct int check (audit_defense_rate_pct between 0 and 100),
  example_scenario text,
  example_numeric jsonb,
  requires_cpa_review boolean not null default false,
  requires_structure_change boolean not null default false,
  cross_references text[],
  last_verified_date date not null default current_date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_dc_jurisdiction on public.deductions_catalog(jurisdiction, active);
create index if not exists idx_dc_risk on public.deductions_catalog(risk_level);
create index if not exists idx_dc_category on public.deductions_catalog(category);

alter table public.deductions_catalog enable row level security;
drop policy if exists deductions_catalog_read on public.deductions_catalog;
create policy deductions_catalog_read on public.deductions_catalog for select
  using (tenant_id is null or tenant_id = public.current_tenant());
grant select on public.deductions_catalog to authenticated;

create or replace function public.get_deductions_catalog(p_jurisdiction text default null)
returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'code',code,'jurisdiction',jurisdiction,'category',category,'title',title,
    'description',short_description,'citation',statute_citation,'subSection',sub_section,
    'risk',risk_level,'defenseRate',audit_defense_rate_pct,'formula',typical_savings_formula,
    'docs',documentation_required,'example',example_numeric,'cpaReview',requires_cpa_review,
    'structureChange',requires_structure_change) order by jurisdiction, code), '[]'::jsonb)
  from public.deductions_catalog
  where active and (tenant_id is null or tenant_id = public.current_tenant())
    and (p_jurisdiction is null or jurisdiction = p_jurisdiction);
$$;
revoke all on function public.get_deductions_catalog(text) from public, anon;
grant execute on function public.get_deductions_catalog(text) to authenticated;
