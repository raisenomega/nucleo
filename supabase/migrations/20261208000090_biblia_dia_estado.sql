-- BIBLIA-D1 — Estado diario del "mensaje del día" POR USUARIO (entrega in-app). Una fila por usuario/día:
-- cuántas veces lo cerró con [x] (dismiss_count), cuándo (last_dismiss_at) y si contestó (answered = escribió
-- reflexión o tocó "Amén/Recibido"). Cadencia: 1× si contesta; si no, reaparece una 2.ª vez pasada ~4h; tras
-- 2 cierres o al contestar, no más ese día. Sin obligación. tenant_id + RLS solo-dueño. El dueño pega el SQL.

begin;

create table if not exists public.biblia_dia_estado (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default current_tenant() references public.tenants(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  fecha date not null default current_date,
  dismiss_count int not null default 0,
  last_dismiss_at timestamptz,
  answered boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (tenant_id, user_id, fecha)
);

create index if not exists biblia_dia_estado_owner on public.biblia_dia_estado (tenant_id, user_id, fecha desc);

alter table public.biblia_dia_estado enable row level security;

drop policy if exists biblia_dia_estado_select on public.biblia_dia_estado;
create policy biblia_dia_estado_select on public.biblia_dia_estado for select
  using (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_dia_estado_insert on public.biblia_dia_estado;
create policy biblia_dia_estado_insert on public.biblia_dia_estado for insert
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_dia_estado_update on public.biblia_dia_estado;
create policy biblia_dia_estado_update on public.biblia_dia_estado for update
  using (tenant_id = current_tenant() and user_id = auth.uid())
  with check (tenant_id = current_tenant() and user_id = auth.uid());

drop policy if exists biblia_dia_estado_delete on public.biblia_dia_estado;
create policy biblia_dia_estado_delete on public.biblia_dia_estado for delete
  using (tenant_id = current_tenant() and user_id = auth.uid());

commit;
