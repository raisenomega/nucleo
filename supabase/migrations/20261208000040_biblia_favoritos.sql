-- BIBLIA-B2 — Versículos favoritos del devocional. El usuario marca una cita (estrella) y persiste por
-- usuario: cruza dispositivos y sobrevive limpiar el navegador. tenant_id + RLS de solo-dueño (cada quien
-- ve/edita SOLO sus favoritos, en su tenant). CRUD directo por RLS (el usuario es dueño de sus filas), sin
-- definer. Texto RVR 1909 es dominio público. El dueño pega este SQL (additivo/idempotente).

begin;

create table if not exists public.biblia_favoritos (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default current_tenant() references public.tenants(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  ref text not null,
  snippet text not null default '',
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id, ref)
);

create index if not exists biblia_favoritos_owner on public.biblia_favoritos (tenant_id, user_id);

alter table public.biblia_favoritos enable row level security;

drop policy if exists biblia_favoritos_select on public.biblia_favoritos;
create policy biblia_favoritos_select on public.biblia_favoritos for select
  using (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_favoritos_insert on public.biblia_favoritos;
create policy biblia_favoritos_insert on public.biblia_favoritos for insert
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_favoritos_delete on public.biblia_favoritos;
create policy biblia_favoritos_delete on public.biblia_favoritos for delete
  using (tenant_id = current_tenant() and user_id = auth.uid());

commit;
