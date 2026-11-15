-- R7b · "Mi Negocio": perfil legal/fiscal COMPLETO del tenant — para que el Contador llene borradores de
-- planillas/contribuciones con datos REALES y las mesas conozcan la identidad de la compañía. Campos
-- aditivos en tenants (ya tiene legal_name, display_name, contact_phone, fiscal_year_start_month).

alter table public.tenants
  add column if not exists business_type text,          -- rubro/actividad (servicios, comercio, …)
  add column if not exists entity_type text,            -- llc | corporation | individuo | sociedad | sin_fines
  add column if not exists ein text,                    -- número patronal federal (EIN)
  add column if not exists merchant_number text,        -- número de comerciante / cuenta SURI (IVU/SUT)
  add column if not exists incorporation_number text,   -- registro de incorporación (Depto de Estado)
  add column if not exists fiscal_address text,
  add column if not exists fiscal_city text,
  add column if not exists fiscal_state text,
  add column if not exists fiscal_zip text,
  add column if not exists insurance_policy text;        -- póliza (Fondo del Seguro del Estado / responsabilidad)

-- Guardar el perfil (solo CEO). El form envía TODAS las claves → se setean todas (vacío = null).
create or replace function public.set_business_profile(p jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant(); _v text;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado'; end if;
  update public.tenants set
    business_type       = nullif(trim(coalesce(p->>'business_type','')),''),
    entity_type         = nullif(trim(coalesce(p->>'entity_type','')),''),
    ein                 = nullif(trim(coalesce(p->>'ein','')),''),
    merchant_number     = nullif(trim(coalesce(p->>'merchant_number','')),''),
    incorporation_number= nullif(trim(coalesce(p->>'incorporation_number','')),''),
    fiscal_address      = nullif(trim(coalesce(p->>'fiscal_address','')),''),
    fiscal_city         = nullif(trim(coalesce(p->>'fiscal_city','')),''),
    fiscal_state        = nullif(trim(coalesce(p->>'fiscal_state','')),''),
    fiscal_zip          = nullif(trim(coalesce(p->>'fiscal_zip','')),''),
    insurance_policy    = nullif(trim(coalesce(p->>'insurance_policy','')),'')
  where id = _t;
end $$;
revoke all on function public.set_business_profile(jsonb) from public, anon;
grant execute on function public.set_business_profile(jsonb) to authenticated;

-- Leer el perfil (para la tarjeta "Mi Negocio" y para el Contador/Oficial de Rentas al llenar planillas).
create or replace function public.get_business_profile()
returns jsonb language sql stable security definer set search_path = public as $$
  select to_jsonb(r) from (
    select legal_name, display_name, contact_phone, fiscal_year_start_month,
      business_type, entity_type, ein, merchant_number, incorporation_number,
      fiscal_address, fiscal_city, fiscal_state, fiscal_zip, insurance_policy
    from public.tenants where id = current_tenant()
  ) r;
$$;
revoke all on function public.get_business_profile() from public, anon;
grant execute on function public.get_business_profile() to authenticated;

-- Jerarquía corporativa: representantes legales, dueños, socios, junta ejecutiva, asesores, junta de consejo.
-- El Contador/Oficial de Rentas la usa para llenar planillas (quién firma, % de participación, identificación).
create table if not exists public.company_people (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  person_role text not null,          -- representante_legal | dueno | socio | junta_ejecutiva | asesor | junta_consejo
  full_name text not null,
  title text,                         -- cargo (Presidente, CFO, Secretario, Tesorero…)
  id_number text,                     -- SSN/ITIN/pasaporte/licencia
  email text,
  phone text,
  ownership_pct numeric(5,2),         -- % de participación (dueños/socios)
  address text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists company_people_tenant_idx on public.company_people (tenant_id, person_role);
alter table public.company_people enable row level security;
create policy company_people_read on public.company_people for select
  using (tenant_id = public.current_tenant());
create policy company_people_write on public.company_people for all
  using (tenant_id = public.current_tenant() and public.is_ceo_or_above())
  with check (tenant_id = public.current_tenant() and public.is_ceo_or_above());

-- Leer la jerarquía (tarjeta "Mi Negocio" + mesas del Contador/Oficial).
create or replace function public.get_company_people()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(r) order by r.person_role, r.full_name), '[]'::jsonb)
  from (
    select id, person_role, full_name, title, id_number, email, phone, ownership_pct, address, notes
    from public.company_people where tenant_id = current_tenant()
  ) r;
$$;
revoke all on function public.get_company_people() from public, anon;
grant execute on function public.get_company_people() to authenticated;

-- Alta/edición de una persona (solo CEO). Si p->>'id' viene, actualiza; si no, inserta.
create or replace function public.upsert_company_person(p jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant(); _id uuid := nullif(p->>'id','')::uuid; _pct numeric := nullif(trim(coalesce(p->>'ownership_pct','')),'')::numeric;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado'; end if;
  if coalesce(trim(p->>'full_name'),'') = '' then raise exception 'Nombre requerido'; end if;
  if _id is null then
    insert into public.company_people (tenant_id, person_role, full_name, title, id_number, email, phone, ownership_pct, address, notes)
    values (_t, coalesce(nullif(trim(p->>'person_role'),''),'socio'), trim(p->>'full_name'),
      nullif(trim(coalesce(p->>'title','')),''), nullif(trim(coalesce(p->>'id_number','')),''),
      nullif(trim(coalesce(p->>'email','')),''), nullif(trim(coalesce(p->>'phone','')),''),
      _pct, nullif(trim(coalesce(p->>'address','')),''), nullif(trim(coalesce(p->>'notes','')),''))
    returning id into _id;
  else
    update public.company_people set
      person_role = coalesce(nullif(trim(p->>'person_role'),''), person_role), full_name = trim(p->>'full_name'),
      title = nullif(trim(coalesce(p->>'title','')),''), id_number = nullif(trim(coalesce(p->>'id_number','')),''),
      email = nullif(trim(coalesce(p->>'email','')),''), phone = nullif(trim(coalesce(p->>'phone','')),''),
      ownership_pct = _pct, address = nullif(trim(coalesce(p->>'address','')),''),
      notes = nullif(trim(coalesce(p->>'notes','')),''), updated_at = now()
    where id = _id and tenant_id = _t;
    if not found then raise exception 'Persona no encontrada'; end if;
  end if;
  return _id;
end $$;
revoke all on function public.upsert_company_person(jsonb) from public, anon;
grant execute on function public.upsert_company_person(jsonb) to authenticated;

-- Baja de una persona (solo CEO).
create or replace function public.delete_company_person(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado'; end if;
  delete from public.company_people where id = p_id and tenant_id = current_tenant();
end $$;
revoke all on function public.delete_company_person(uuid) from public, anon;
grant execute on function public.delete_company_person(uuid) to authenticated;
