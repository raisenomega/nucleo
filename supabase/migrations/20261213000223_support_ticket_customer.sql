-- A1 — Vincular un ticket de soporte a un cliente del portal (buscador por nombre/#orden en el form).
-- Columna nullable + trigger que PRESERVA el aislamiento de tenant: si el customer_id no pertenece al
-- mismo tenant del ticket, se anula (nunca cruza tenants). RLS del ticket ya cubre la fila por tenant_id.
alter table public.support_tickets
  add column if not exists customer_id uuid references public.customer_profiles(id) on delete set null;

create or replace function public.support_ticket_customer_tenant_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.customer_id is not null and not exists (
    select 1 from public.customer_profiles cp where cp.id = new.customer_id and cp.tenant_id = new.tenant_id
  ) then
    new.customer_id := null;
  end if;
  return new;
end $$;

drop trigger if exists trg_support_ticket_customer_guard on public.support_tickets;
create trigger trg_support_ticket_customer_guard before insert or update on public.support_tickets
  for each row execute function public.support_ticket_customer_tenant_guard();
