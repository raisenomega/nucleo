-- BIBLIA-B4 — Devocional diario. Cada usuario escribe su reflexión/anotaciones de un día (una fila por fecha).
-- El "versículo del día" NO se guarda aquí (es determinista por fecha en el cliente): esto persiste lo que la
-- persona escribe. tenant_id + RLS solo-dueño (cada quien ve/edita SOLO su devocional, en su tenant). CRUD
-- directo por RLS, sin definer. El dueño pega este SQL (additivo/idempotente).

begin;

create table if not exists public.biblia_devocional (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default current_tenant() references public.tenants(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  fecha date not null default current_date,
  reflexion text not null default '',
  updated_at timestamptz not null default now(),
  unique (tenant_id, user_id, fecha)
);

create index if not exists biblia_devocional_owner on public.biblia_devocional (tenant_id, user_id, fecha desc);

alter table public.biblia_devocional enable row level security;

drop policy if exists biblia_devocional_select on public.biblia_devocional;
create policy biblia_devocional_select on public.biblia_devocional for select
  using (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_devocional_insert on public.biblia_devocional;
create policy biblia_devocional_insert on public.biblia_devocional for insert
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_devocional_update on public.biblia_devocional;
create policy biblia_devocional_update on public.biblia_devocional for update
  using (tenant_id = current_tenant() and user_id = auth.uid())
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_devocional_delete on public.biblia_devocional;
create policy biblia_devocional_delete on public.biblia_devocional for delete
  using (tenant_id = current_tenant() and user_id = auth.uid());

commit;
