-- R7b.1 · Rubros/actividades PERSONALIZADOS por tenant — cuando los predefinidos no aplican.
-- Alimenta el selector de "Mi Negocio". recommended_basis es ADVISORY (el base real se setea en GL,
-- por implicación legal); aquí solo guía la recomendación que ve el dueño.
create table if not exists public.tenant_rubros (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  label text not null,
  recommended_basis text check (recommended_basis in ('cash', 'accrual')),
  created_at timestamptz not null default now()
);
create unique index if not exists tenant_rubros_uq on public.tenant_rubros (tenant_id, lower(label));
alter table public.tenant_rubros enable row level security;
create policy tenant_rubros_read on public.tenant_rubros for select
  using (tenant_id = public.current_tenant());
create policy tenant_rubros_write on public.tenant_rubros for all
  using (tenant_id = public.current_tenant() and public.is_ceo_or_above())
  with check (tenant_id = public.current_tenant() and public.is_ceo_or_above());

-- Leer los rubros propios del tenant (para el selector de "Mi Negocio").
create or replace function public.get_tenant_rubros()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(r) order by r.label), '[]'::jsonb)
  from (select id, label, recommended_basis from public.tenant_rubros where tenant_id = current_tenant()) r;
$$;
revoke all on function public.get_tenant_rubros() from public, anon;
grant execute on function public.get_tenant_rubros() to authenticated;

-- Crear un rubro propio (solo CEO). Idempotente por (tenant, label) case-insensitive: si ya existe, lo devuelve.
create or replace function public.add_tenant_rubro(p jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare _t uuid := current_tenant(); _label text := nullif(trim(coalesce(p->>'label','')),''); _basis text := nullif(trim(coalesce(p->>'recommended_basis','')),''); _id uuid;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado'; end if;
  if _label is null then raise exception 'Nombre requerido'; end if;
  if _basis is not null and _basis not in ('cash', 'accrual') then raise exception 'Base inválida'; end if;
  insert into public.tenant_rubros (tenant_id, label, recommended_basis) values (_t, _label, _basis)
  on conflict (tenant_id, lower(label)) do update set recommended_basis = excluded.recommended_basis
  returning id into _id;
  return _id;
end $$;
revoke all on function public.add_tenant_rubro(jsonb) from public, anon;
grant execute on function public.add_tenant_rubro(jsonb) to authenticated;
