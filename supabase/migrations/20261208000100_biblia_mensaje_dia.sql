-- BIBLIA-D2 — Mensaje del día CONFIGURABLE por el tenant. El CEO/COO escribe un mensaje para su negocio y
-- TODOS sus usuarios lo reciben ese día (cada uno con su propia reflexión). Si no hay, cae al versículo
-- automático. Una fila por tenant/día. Lectura = cualquier miembro del tenant; ESCRITURA = solo CEO/COO
-- (rol del JWT). El dueño pega este SQL (additivo/idempotente).

begin;

create table if not exists public.biblia_mensaje_dia (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null default current_tenant() references public.tenants(id) on delete cascade,
  fecha date not null default current_date,
  texto text not null default '',
  cita text,
  created_by uuid not null default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, fecha)
);

create index if not exists biblia_mensaje_dia_tenant on public.biblia_mensaje_dia (tenant_id, fecha desc);

alter table public.biblia_mensaje_dia enable row level security;

-- Lectura: cualquier miembro del tenant recibe el mensaje.
drop policy if exists biblia_mensaje_dia_select on public.biblia_mensaje_dia;
create policy biblia_mensaje_dia_select on public.biblia_mensaje_dia for select
  using (tenant_id = current_tenant());

-- Escritura: SOLO CEO/COO del tenant (rol del JWT inyectado por el custom_access_token_hook).
drop policy if exists biblia_mensaje_dia_insert on public.biblia_mensaje_dia;
create policy biblia_mensaje_dia_insert on public.biblia_mensaje_dia for insert
  with check (tenant_id = current_tenant()
    and coalesce(current_setting('request.jwt.claims', true)::jsonb->>'user_role','') in ('ceo','coo'));

drop policy if exists biblia_mensaje_dia_update on public.biblia_mensaje_dia;
create policy biblia_mensaje_dia_update on public.biblia_mensaje_dia for update
  using (tenant_id = current_tenant()
    and coalesce(current_setting('request.jwt.claims', true)::jsonb->>'user_role','') in ('ceo','coo'))
  with check (tenant_id = current_tenant()
    and coalesce(current_setting('request.jwt.claims', true)::jsonb->>'user_role','') in ('ceo','coo'));

drop policy if exists biblia_mensaje_dia_delete on public.biblia_mensaje_dia;
create policy biblia_mensaje_dia_delete on public.biblia_mensaje_dia for delete
  using (tenant_id = current_tenant()
    and coalesce(current_setting('request.jwt.claims', true)::jsonb->>'user_role','') in ('ceo','coo'));

commit;
