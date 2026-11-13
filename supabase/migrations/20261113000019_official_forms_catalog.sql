-- Gestión · Catálogo curado de formularios oficiales (PR/USA/…). Biblioteca que el Contador
-- consulta y que el superadmin cura. tenant_id null = catálogo global; set = propio del tenant.

create table if not exists public.official_forms (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  jurisdiction text not null default 'PR',
  category text not null,
  code text,
  name text not null,
  authority text,
  frequency text,
  source_url text,
  description text,
  fillable boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.official_forms enable row level security;
drop policy if exists official_forms_read on public.official_forms;
create policy official_forms_read on public.official_forms for select
  using (tenant_id is null or tenant_id = public.current_tenant());
grant select on public.official_forms to authenticated;

-- Lectura para el agente (global + propio del tenant), filtrable por jurisdicción.
create or replace function public.get_official_forms(p_jurisdiction text default null)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'code', code, 'name', name, 'jurisdiction', jurisdiction, 'category', category,
    'authority', authority, 'frequency', frequency, 'source_url', source_url,
    'description', description, 'fillable', fillable)
    order by jurisdiction, category, name), '[]'::jsonb)
  from public.official_forms
  where active and (tenant_id is null or tenant_id = public.current_tenant())
    and (p_jurisdiction is null or jurisdiction = p_jurisdiction);
$$;
revoke all on function public.get_official_forms(text) from public, anon;
grant execute on function public.get_official_forms(text) to authenticated;

-- Curaduría (solo superadmin): alta/edición y baja del catálogo global.
create or replace function public.admin_upsert_official_form(
  p_id uuid, p_jurisdiction text, p_category text, p_name text,
  p_code text default null, p_authority text default null, p_frequency text default null,
  p_source_url text default null, p_description text default null, p_fillable boolean default false,
  p_active boolean default true) returns uuid
language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
  if not public.is_superadmin() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_id is null then
    insert into public.official_forms (jurisdiction, category, code, name, authority, frequency, source_url, description, fillable, active)
    values (p_jurisdiction, p_category, p_code, p_name, p_authority, p_frequency, p_source_url, p_description, p_fillable, p_active)
    returning id into _id;
  else
    update public.official_forms set jurisdiction = p_jurisdiction, category = p_category, code = p_code,
      name = p_name, authority = p_authority, frequency = p_frequency, source_url = p_source_url,
      description = p_description, fillable = p_fillable, active = p_active
    where id = p_id returning id into _id;
  end if;
  return _id;
end; $$;
revoke all on function public.admin_upsert_official_form(uuid,text,text,text,text,text,text,text,text,boolean,boolean) from public, anon;
grant execute on function public.admin_upsert_official_form(uuid,text,text,text,text,text,text,text,text,boolean,boolean) to authenticated;

create or replace function public.admin_delete_official_form(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_superadmin() then raise exception 'NOT_AUTHORIZED'; end if;
  delete from public.official_forms where id = p_id;
end; $$;
revoke all on function public.admin_delete_official_form(uuid) from public, anon;
grant execute on function public.admin_delete_official_form(uuid) to authenticated;

-- Semilla curada (punto de partida; el número/versión vigente se confirma con el CPA).
with seed(jurisdiction, category, code, name, authority, frequency, source_url, fillable) as (values
  ('PR','IVU','SC 2915','Planilla Mensual de Impuesto sobre Ventas y Uso (IVU)','Departamento de Hacienda PR (SURI)','monthly','https://suri.hacienda.pr.gov/',true),
  ('PR','Registro','SC 2788','Certificado de Registro de Comerciante','Departamento de Hacienda PR (SURI)','event','https://suri.hacienda.pr.gov/',false),
  ('PR','Renta','480.2','Planilla de Contribución sobre Ingresos de Corporaciones','Departamento de Hacienda PR','annual','https://www.hacienda.pr.gov/',true),
  ('PR','Informativas','480.6','Declaraciones Informativas (serie 480.6)','Departamento de Hacienda PR','annual','https://www.hacienda.pr.gov/',true),
  ('PR','Corporativo','Informe Anual','Informe Anual de Corporación/LLC','Departamento de Estado PR','annual','https://rceweb.estado.pr.gov/',false),
  ('PR','Nómina','499R-1B','Planilla Trimestral Patronal de Retención','Departamento de Hacienda PR','quarterly','https://www.hacienda.pr.gov/',true),
  ('PR','Nómina','499R-2/W-2PR','Comprobante de Retención (W-2PR)','Departamento de Hacienda PR','annual','https://www.hacienda.pr.gov/',true),
  ('US','Nómina','Form 941','Employer''s Quarterly Federal Tax Return','IRS','quarterly','https://www.irs.gov/forms-pubs/about-form-941',true),
  ('US','Nómina','Form 940','Employer''s Annual Federal Unemployment (FUTA) Tax Return','IRS','annual','https://www.irs.gov/forms-pubs/about-form-940',true),
  ('US','Nómina','Form W-2','Wage and Tax Statement','IRS / SSA','annual','https://www.irs.gov/forms-pubs/about-form-w-2',true),
  ('US','Informativas','Form 1099-NEC','Nonemployee Compensation','IRS','annual','https://www.irs.gov/forms-pubs/about-form-1099-nec',true),
  ('US','Renta','Form 1120','U.S. Corporation Income Tax Return','IRS','annual','https://www.irs.gov/forms-pubs/about-form-1120',true),
  ('US','Renta','Form 1065','U.S. Return of Partnership Income','IRS','annual','https://www.irs.gov/forms-pubs/about-form-1065',true),
  ('US','Renta','Form 1040-ES','Estimated Tax for Individuals','IRS','quarterly','https://www.irs.gov/forms-pubs/about-form-1040-es',true))
insert into public.official_forms (jurisdiction, category, code, name, authority, frequency, source_url, fillable)
select s.jurisdiction, s.category, s.code, s.name, s.authority, s.frequency, s.source_url, s.fillable
from seed s
where not exists (select 1 from public.official_forms o where o.tenant_id is null and o.jurisdiction = s.jurisdiction and o.code = s.code);
