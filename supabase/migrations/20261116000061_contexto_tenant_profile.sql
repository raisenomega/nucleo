-- CONTEXTO DEL NEGOCIO (nivel plataforma): perfil por tenant para que TODOS los agentes sepan en qué
-- negocio corren (industria, región, competidores LOCALES reales, metas). Esquema alineado con el
-- onboarding de Omega (mismos nombres) para el contrato de contexto de la trilogía raisen. Ver
-- docs-nucleo/CONTEXTO-NEGOCIO-NUCLEO.md. 1 fila por tenant; el ceo+ edita el suyo.

create table if not exists public.tenant_profile (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  industry text, regions text[], municipio text, website text,
  niche text, vertical text, business_what text, business_to_whom text, business_diff text,
  business_size text, years_operating int,
  competitors jsonb not null default '[]',          -- [{name, url}]
  primary_goal text[], goal_this_month text, goal_this_quarter text,
  revenue_target numeric, success_metric text,
  updated_at timestamptz not null default now()
);
alter table public.tenant_profile enable row level security;

-- El tenant lee su propio perfil (el Edge, con el JWT del usuario, lo lee así para inyectarlo).
drop policy if exists tp_own_read on public.tenant_profile;
create policy tp_own_read on public.tenant_profile
  for select using (tenant_id = current_tenant());

-- Lectura para el frontend (equivalente al select con RLS).
create or replace function public.get_tenant_profile()
returns public.tenant_profile language sql stable security definer set search_path to 'public'
as $function$ select * from public.tenant_profile where tenant_id = current_tenant(); $function$;

-- Upsert del wizard (gated ceo+). Parcial OK: campos ausentes en el jsonb quedan null.
create or replace function public.upsert_tenant_profile(p jsonb)
returns void language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  insert into public.tenant_profile as t (tenant_id, industry, regions, municipio, website,
    niche, vertical, business_what, business_to_whom, business_diff, business_size, years_operating,
    competitors, primary_goal, goal_this_month, goal_this_quarter, revenue_target, success_metric, updated_at)
  values (current_tenant(), p->>'industry',
    case when p ? 'regions' then array(select jsonb_array_elements_text(p->'regions')) end,
    p->>'municipio', p->>'website', p->>'niche', p->>'vertical', p->>'business_what', p->>'business_to_whom',
    p->>'business_diff', p->>'business_size', nullif(p->>'years_operating','')::int,
    coalesce(p->'competitors', '[]'::jsonb),
    case when p ? 'primary_goal' then array(select jsonb_array_elements_text(p->'primary_goal')) end,
    p->>'goal_this_month', p->>'goal_this_quarter', nullif(p->>'revenue_target','')::numeric, p->>'success_metric', now())
  on conflict (tenant_id) do update set
    industry=excluded.industry, regions=excluded.regions, municipio=excluded.municipio, website=excluded.website,
    niche=excluded.niche, vertical=excluded.vertical, business_what=excluded.business_what,
    business_to_whom=excluded.business_to_whom, business_diff=excluded.business_diff,
    business_size=excluded.business_size, years_operating=excluded.years_operating,
    competitors=excluded.competitors, primary_goal=excluded.primary_goal,
    goal_this_month=excluded.goal_this_month, goal_this_quarter=excluded.goal_this_quarter,
    revenue_target=excluded.revenue_target, success_metric=excluded.success_metric, updated_at=now();
end $function$;
