-- BIBLIA-B4c — Resaltados de versículos. Cada usuario marca un versículo con un color (resaltador). Una fila
-- por referencia; cambiar de color actualiza, quitar borra. tenant_id + RLS solo-dueño (cada quien ve/edita
-- SOLO sus resaltados, en su tenant). CRUD directo por RLS, sin definer. `snippet` guarda el texto para
-- listarlo sin re-consultar la API. El dueño pega este SQL (additivo/idempotente).

begin;

create table if not exists public.biblia_resaltados (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default current_tenant() references public.tenants(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  ref text not null,
  color text not null default 'amber',
  snippet text not null default '',
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id, ref)
);

create index if not exists biblia_resaltados_owner on public.biblia_resaltados (tenant_id, user_id);

alter table public.biblia_resaltados enable row level security;

drop policy if exists biblia_resaltados_select on public.biblia_resaltados;
create policy biblia_resaltados_select on public.biblia_resaltados for select
  using (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_resaltados_insert on public.biblia_resaltados;
create policy biblia_resaltados_insert on public.biblia_resaltados for insert
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_resaltados_update on public.biblia_resaltados;
create policy biblia_resaltados_update on public.biblia_resaltados for update
  using (tenant_id = current_tenant() and user_id = auth.uid())
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_resaltados_delete on public.biblia_resaltados;
create policy biblia_resaltados_delete on public.biblia_resaltados for delete
  using (tenant_id = current_tenant() and user_id = auth.uid());

commit;
