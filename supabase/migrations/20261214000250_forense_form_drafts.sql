-- FF-11a · Framework de BORRADORES de formularios para el CPA. Downstream puro: NO toca el motor sellado.
-- Pieza 1: el catálogo (Gestión) gana aplicabilidad curada por entidad (null = aplica a todas; el super-admin
-- la cura). Pieza 2: tabla de borradores llenos por tenant+mes (el llenador los escribe en FF-11b; aquí solo la
-- estructura). Pieza 3: reader que lista las formas fillable que APLICAN al negocio del mes, con estado, gated.

-- (1) Aplicabilidad curada en el catálogo global/por-tenant.
alter table public.official_forms add column if not exists applies_entity_types text[];

-- (2) Borradores por tenant+mes. Escritura solo service_role (el llenador); lectura por el propio tenant.
create table if not exists public.forense_form_drafts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  period_month date not null,
  form_code text not null,
  field_values jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','ready','submitted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, period_month, form_code)
);
alter table public.forense_form_drafts enable row level security;
drop policy if exists forense_form_drafts_read on public.forense_form_drafts;
create policy forense_form_drafts_read on public.forense_form_drafts for select
  using (tenant_id = public.current_tenant());
revoke all on public.forense_form_drafts from anon, authenticated;
grant select on public.forense_form_drafts to authenticated;
grant all on public.forense_form_drafts to service_role;

-- (3) Reader: formas fillable que aplican (jurisdicción del tenant + entidad curada) del mes, con estado de
-- borrador. Gate de desbloqueo idéntico a get_optimizer_package (subsidia/entitlement). Tenant EXPLÍCITO.
create or replace function public.get_forense_applicable_forms(p_period_month date default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_sub boolean;
  v_m date;
  v_ent text;
  v_jur text;
  v_forms jsonb;
begin
  if v_tenant is null then return jsonb_build_object('state', 'none'); end if;
  v_sub := public.is_platform_subsidized(v_tenant);
  if p_period_month is null then
    select max(period_month) into v_m from public.optimizer_runs
      where tenant_id = v_tenant and status = 'ready' and package is not null;
  else
    select period_month into v_m from public.optimizer_runs
      where tenant_id = v_tenant and period_month = p_period_month and status = 'ready' and package is not null;
  end if;
  if v_m is null then return jsonb_build_object('state', 'none'); end if;
  if not (v_sub or exists (select 1 from public.optimizer_entitlements e
      where e.tenant_id = v_tenant and e.period_month = v_m and e.status = 'unlocked')) then
    return jsonb_build_object('state', 'locked', 'period', to_char(v_m, 'YYYY-MM-DD'));
  end if;
  select entity_type, fiscal_state into v_ent, v_jur from public.tenants where id = v_tenant;
  select coalesce(jsonb_agg(jsonb_build_object(
    'code', o.code, 'name', o.name, 'jurisdiction', o.jurisdiction, 'category', o.category,
    'frequency', o.frequency, 'source_url', o.source_url, 'status', coalesce(d.status, 'pending')
  ) order by o.jurisdiction, o.category, o.name), '[]'::jsonb) into v_forms
  from public.official_forms o
  left join public.forense_form_drafts d
    on d.tenant_id = v_tenant and d.period_month = v_m and d.form_code = o.code
  where o.active and o.fillable
    and (o.tenant_id is null or o.tenant_id = v_tenant)
    and (o.jurisdiction = 'US' or o.jurisdiction = v_jur)
    and (o.applies_entity_types is null or v_ent = any(o.applies_entity_types));
  return jsonb_build_object('state', 'unlocked', 'period', to_char(v_m, 'YYYY-MM-DD'), 'forms', v_forms);
end; $$;
revoke all on function public.get_forense_applicable_forms(date) from public, anon;
grant execute on function public.get_forense_applicable_forms(date) to authenticated;

-- (4) Semilla de aplicabilidad SOLO para lo inequívoco (legal-first): income por entidad. El resto (nómina/IVU/
-- informativas) queda null = aplica a todas, hasta curaduría del super-admin (caso LLC se decide por elección fiscal).
update public.official_forms set applies_entity_types = array['corporation'] where code = '480.2' and jurisdiction = 'PR';
update public.official_forms set applies_entity_types = array['corporation'] where code = 'Form 1120' and jurisdiction = 'US';
update public.official_forms set applies_entity_types = array['sociedad']    where code = 'Form 1065' and jurisdiction = 'US';
update public.official_forms set applies_entity_types = array['individuo']   where code = 'Form 1040-ES' and jurisdiction = 'US';
