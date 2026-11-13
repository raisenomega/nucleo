-- R7 capa 2 · Oficial de Rentas como ESTRATEGA FISCAL (optimización legal, anclada y citable).
-- Catálogo de incentivos/deducciones con FUENTE OFICIAL citable (la capa de seguridad = citar la fuente).
-- tenant_id null = catálogo global; tenant_id set = incentivo propio del tenant. RLS: global + propio.
-- Seed = punto de partida verificable (alto nivel + enlace oficial); el CPA/owner lo amplía. El agente
-- SURFACEA y cita; NUNCA inventa tasas/requisitos; la elegibilidad y la radicación las confirma el CPA.

create table if not exists public.fiscal_incentives (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references public.tenants(id),
  jurisdiction text not null default 'PR',
  name text not null,
  category text,
  summary text not null,
  requisitos text,
  source_name text not null,
  source_url text not null,
  active boolean not null default true,
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);
alter table public.fiscal_incentives enable row level security;
drop policy if exists fiscal_incentives_read on public.fiscal_incentives;
create policy fiscal_incentives_read on public.fiscal_incentives for select
  using (tenant_id is null or tenant_id = public.current_tenant());
grant select on public.fiscal_incentives to authenticated;

insert into public.fiscal_incentives (tenant_id, jurisdiction, name, category, summary, requisitos, source_name, source_url, sort_order) values
  (null,'PR','Ley 60-2019 (Código de Incentivos) — Servicios de Exportación','incentivo_pr','Tasa contributiva corporativa preferencial (hasta 4%) sobre ingreso de servicios de exportación elegibles, bajo decreto.','Requiere decreto del DDEC, operación elegible y cumplimiento continuo. Confirmar elegibilidad con CPA/abogado.','DDEC — Incentivos','https://www.ddec.pr.gov/',10),
  (null,'PR','Ley 60-2019 — Inversionista Residente Individual','incentivo_pr','Trato preferencial (incluida 0% en ciertas ganancias de capital/dividendos/intereses de fuente PR) para residentes bona fide bajo decreto.','Residencia bona fide en PR, decreto individual, donativo anual y demás requisitos. Confirmar con CPA/abogado.','DDEC — Incentivos','https://www.ddec.pr.gov/',20),
  (null,'US','IRS Sección 179 — Gasto inmediato de activos','deduccion_federal','Permite deducir en el año el costo de equipo/propiedad calificada (hasta el límite anual) en vez de depreciarlo.','Activo calificado puesto en servicio en el año; límites y phase-out anuales. Ver IRS / CPA.','IRS — Publication 946','https://www.irs.gov/publications/p946',30),
  (null,'US','Depreciación bonificada (Bonus Depreciation)','deduccion_federal','Deducción acelerada de un porcentaje del costo de activos calificados en el primer año.','Activo calificado; el porcentaje aplicable varía por año. Ver IRS / CPA.','IRS','https://www.irs.gov/',40),
  (null,'US','Gastos ordinarios y necesarios del negocio (IRC §162)','deduccion_federal','Los gastos ordinarios y necesarios para operar el negocio son deducibles (incl. vehículo por millaje o costo real, con sustento).','Deben ser ordinarios, necesarios y documentados; reglas específicas por tipo de gasto. Ver IRS / CPA.','IRS — Deducting Business Expenses','https://www.irs.gov/businesses/small-businesses-self-employed/deducting-business-expenses',50),
  (null,'PR','Deducciones del negocio — Hacienda PR','deduccion_pr','Gastos ordinarios y necesarios del negocio deducibles en la planilla de PR, con la documentación requerida.','Sustento y cumplimiento con el Código de Rentas Internas de PR. Ver Hacienda / CPA.','Hacienda PR (SURI)','https://www.hacienda.pr.gov/',60);

create or replace function public.get_fiscal_incentives(p_jurisdiction text default null)
returns jsonb language sql stable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'name',name,'jurisdiction',jurisdiction,'category',category,'summary',summary,
    'requisitos',requisitos,'source',source_name,'source_url',source_url) order by sort_order), '[]'::jsonb)
  from public.fiscal_incentives
  where active and (tenant_id is null or tenant_id = public.current_tenant())
    and (p_jurisdiction is null or jurisdiction = p_jurisdiction or jurisdiction = 'ALL');
$$;
grant execute on function public.get_fiscal_incentives(text) to authenticated;
