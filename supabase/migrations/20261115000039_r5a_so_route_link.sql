-- R5a · Backend del loop venta↔campo (ver docs-nucleo/AUDIT-FLUJO-VENTA.md, R5). Hoy 76/82 órdenes de venta
-- quedan en 'draft' porque NO hay puente a rutas. Esto liga parada↔orden, hereda el cliente de la orden, y
-- reconcilia la orden a 'shipped' cuando el empleado completa la parada. (La UX del despachador para agendar
-- las órdenes pendientes es R5b.)

-- 1) Link parada → orden de venta.
alter table public.route_stops add column if not exists sales_order_id uuid references public.sales_orders(id) on delete set null;
create index if not exists idx_route_stops_sales_order on public.route_stops(sales_order_id);

-- 2) Autolink de cliente: si la parada viene de una orden, hereda SU cliente primero; si no, match por teléfono
--    (o crea perfil ligero, R1). Así la parada ligada a una orden nunca queda sin cliente.
create or replace function public._route_stop_autolink_customer()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.customer_id is null and new.sales_order_id is not null then
    new.customer_id := (select customer_id from public.sales_orders where id = new.sales_order_id);
  end if;
  if new.customer_id is null and new.phone is not null then
    new.customer_id := public._ensure_route_customer(new.tenant_id, new.client_name, new.phone, new.address, new.city);
  end if;
  return new;
end $$;

-- 3) upsert_route: acepta sales_order_id en el jsonb de cada parada (resto igual).
create or replace function public.upsert_route(p_date date, p_assigned_to uuid, p_notes text, p_stops jsonb)
returns uuid language plpgsql set search_path to 'public', 'pg_temp' as $function$
declare _cid uuid := gen_random_uuid(); _rid uuid; _base int;
begin
  insert into public.service_routes (route_date, assigned_to, notes)
    values (p_date, p_assigned_to, nullif(btrim(p_notes), ''))
    on conflict (tenant_id, route_date, assigned_to) where deleted_at is null do nothing
    returning id into _rid;
  if _rid is null then
    select id into _rid from public.service_routes
      where tenant_id = current_tenant() and route_date = p_date and assigned_to = p_assigned_to and deleted_at is null;
    if _rid is null then
      raise warning 'upsert_route [%] insert-no-conflict + select-null: date=% assigned_to=% tenant=%', _cid, p_date, p_assigned_to, current_tenant();
      raise exception 'upsert_route: no autorizado o ruta inaccesible';
    end if;
    if nullif(btrim(p_notes), '') is not null then
      update public.service_routes set notes = coalesce(notes || E'\n---\n', '') || btrim(p_notes) where id = _rid;
    end if;
  end if;
  select coalesce(max(stop_order), 0) into _base from public.route_stops where route_id = _rid and deleted_at is null;
  insert into public.route_stops (route_id, stop_order, client_name, address, city, service_type, scheduled_time, estimated_amount, notes, phone, customer_id, sales_order_id)
    select _rid, _base + ord::int, e->>'client_name', e->>'address', nullif(e->>'city',''), e->>'service_type',
           (e->>'scheduled_time')::time, (e->>'estimated_amount')::numeric, nullif(e->>'notes',''), nullif(e->>'phone',''),
           nullif(e->>'customer_id','')::uuid, nullif(e->>'sales_order_id','')::uuid
    from jsonb_array_elements(coalesce(p_stops, '[]'::jsonb)) with ordinality as t(e, ord);
  return _rid;
exception when others then
  raise warning 'upsert_route [%] EXCEPTION: sqlstate=% msg=% date=% assigned_to=%', _cid, sqlstate, sqlerrm, p_date, p_assigned_to;
  raise;
end; $function$;

-- 4) Reconciliar: al completar una parada ligada a una orden, la orden pasa a 'shipped' (servicio entregado).
--    Solo desde draft/confirmed (no pisa invoiced/closed/cancelled).
create or replace function public._reconcile_so_on_stop_complete()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.sales_order_id is not null and new.status = 'Completada' and coalesce(old.status,'') <> 'Completada' then
    update public.sales_orders set status = 'shipped'
      where id = new.sales_order_id and status in ('draft','confirmed');
  end if;
  return new;
end $$;
drop trigger if exists trg_reconcile_so_on_stop on public.route_stops;
create trigger trg_reconcile_so_on_stop after update of status on public.route_stops
  for each row execute function public._reconcile_so_on_stop_complete();
