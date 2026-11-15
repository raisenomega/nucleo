-- R8a · Atribución AUTOMÁTICA de income por canal — para no hacerlo a mano nunca más.
-- Diagnóstico: record_stop_payment (cobro ruta) y process_recurring_payment YA setean customer_id.
-- Pero complete_route_stop, record_invoice_payment y confirm_landing_order NO → income nuevo se orfanaba.
-- En vez de reescribir esas 3 funciones (confirm_landing_order es grande/riesgoso), se agrega una capa de
-- triggers idempotentes sobre las tablas-fuente: cuando una fila liga un income, le propaga su customer_id.
-- Robusto: atrapa CUALQUIER camino presente o futuro que ligue income, sin tocar la lógica de dinero.

-- 1) Ruta: route_stops.linked_income_id → income.customer_id = stop.customer_id
create or replace function public._attr_income_from_stop()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.linked_income_id is not null and new.customer_id is not null then
    update public.income set customer_id = new.customer_id
    where id = new.linked_income_id and customer_id is null and deleted_at is null;
  end if;
  return new;
end $$;
drop trigger if exists trg_attr_income_stop on public.route_stops;
create trigger trg_attr_income_stop after insert or update of linked_income_id, customer_id on public.route_stops
  for each row execute function public._attr_income_from_stop();

-- 2) Factura: invoice_payments.linked_income_id → income.customer_id = invoice.customer_id
create or replace function public._attr_income_from_invpay()
returns trigger language plpgsql security definer set search_path = public as $$
declare _cid uuid;
begin
  if new.linked_income_id is not null then
    select customer_id into _cid from public.invoices where id = new.invoice_id;
    if _cid is not null then
      update public.income set customer_id = _cid
      where id = new.linked_income_id and customer_id is null and deleted_at is null;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_attr_income_invpay on public.invoice_payments;
create trigger trg_attr_income_invpay after insert or update of linked_income_id on public.invoice_payments
  for each row execute function public._attr_income_from_invpay();

-- 3) Web: tenant_landing_orders (income ligado por order_number) → income.customer_id = order.customer_id
create or replace function public._attr_income_from_order()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.customer_id is not null and coalesce(new.order_number,'') <> '' then
    update public.income set customer_id = new.customer_id
    where tenant_id = new.tenant_id and order_number = new.order_number and customer_id is null and deleted_at is null;
  end if;
  return new;
end $$;
drop trigger if exists trg_attr_income_order on public.tenant_landing_orders;
create trigger trg_attr_income_order after insert or update of customer_id, status, order_number on public.tenant_landing_orders
  for each row execute function public._attr_income_from_order();

-- Backfill único: cierra lo histórico que SÍ tiene vínculo (pagos de factura sin atribuir).
update public.income i set customer_id = inv.customer_id
from public.invoice_payments ip join public.invoices inv on inv.id = ip.invoice_id
where ip.linked_income_id = i.id and inv.customer_id is not null and i.customer_id is null and i.deleted_at is null;

update public.income i set customer_id = rs.customer_id
from public.route_stops rs
where rs.linked_income_id = i.id and rs.customer_id is not null and i.customer_id is null and i.deleted_at is null;

update public.income i set customer_id = o.customer_id
from public.tenant_landing_orders o
where o.order_number = i.order_number and o.tenant_id = i.tenant_id and o.customer_id is not null
  and i.customer_id is null and i.deleted_at is null;
