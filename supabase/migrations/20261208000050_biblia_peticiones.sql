-- BIBLIA-B3 — Peticiones de oración del devocional. El usuario escribe peticiones, las marca respondidas y
-- las borra. Persisten por usuario: cruzan dispositivos y sobreviven limpiar el navegador. tenant_id + RLS de
-- solo-dueño (cada quien ve/edita SOLO las suyas, en su tenant). CRUD directo por RLS (incluye UPDATE para
-- marcar respondida), sin definer. El dueño pega este SQL (additivo/idempotente).

begin;

create table if not exists public.biblia_peticiones (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default current_tenant() references public.tenants(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  texto text not null,
  answered boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists biblia_peticiones_owner on public.biblia_peticiones (tenant_id, user_id);

alter table public.biblia_peticiones enable row level security;

drop policy if exists biblia_peticiones_select on public.biblia_peticiones;
create policy biblia_peticiones_select on public.biblia_peticiones for select
  using (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_peticiones_insert on public.biblia_peticiones;
create policy biblia_peticiones_insert on public.biblia_peticiones for insert
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_peticiones_update on public.biblia_peticiones;
create policy biblia_peticiones_update on public.biblia_peticiones for update
  using (tenant_id = current_tenant() and user_id = auth.uid())
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_peticiones_delete on public.biblia_peticiones;
create policy biblia_peticiones_delete on public.biblia_peticiones for delete
  using (tenant_id = current_tenant() and user_id = auth.uid());

commit;
