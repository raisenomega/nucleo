-- NV-PIN-R2 — Mis Novedades persistente. Los pins del usuario (portadas que fijó según sus gustos)
-- pasan de localStorage (Fase 1) a DB por-usuario: cruzan dispositivos y sobreviven limpiar el navegador.
-- tenant_id + RLS de solo-dueño (cada quien ve/edita SOLO sus pins). Sin cross-tenant, sin definer: el
-- usuario es dueño de sus filas → CRUD directo por RLS. El dueño pega este SQL (additivo/idempotente).

begin;

create table if not exists public.novedades_pins (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default current_tenant() references public.tenants(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  pin_key text not null,
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id, pin_key)
);

create index if not exists novedades_pins_owner on public.novedades_pins (tenant_id, user_id);

alter table public.novedades_pins enable row level security;

-- Solo-dueño: el usuario ve/crea/borra SOLO sus propios pins dentro de su tenant.
drop policy if exists novedades_pins_select on public.novedades_pins;
create policy novedades_pins_select on public.novedades_pins for select
  using (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists novedades_pins_insert on public.novedades_pins;
create policy novedades_pins_insert on public.novedades_pins for insert
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists novedades_pins_delete on public.novedades_pins;
create policy novedades_pins_delete on public.novedades_pins for delete
  using (tenant_id = current_tenant() and user_id = auth.uid());

commit;
