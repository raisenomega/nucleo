-- Fase 2b — Guardrails de dato (285df406, 82a08498, 1ee771e9).
-- Solo lectura de negocio salvo el auto-link (que SANA, no bloquea).

-- 1) 285df406 — Parada con cobro pendiente sin cliente.
--    Ya existe _route_stop_autolink_customer (BEFORE trigger trg_route_stop_autolink): vincula por
--    sales_order_id y, si hay teléfono, por _ensure_route_customer. Gap real: una parada SIN teléfono
--    (ni SO) queda sin customer_id aunque el cliente YA exista por nombre. Agrego una última red a la
--    MISMA función (sin trigger nuevo, sin carrera de orden): vincular a UNA coincidencia exacta por
--    nombre (case-insensitive, trim). No crea cliente ni adivina si hay 0 o varias coincidencias.
create or replace function public._route_stop_autolink_customer()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare _ids uuid[];
begin
  if new.customer_id is null and new.sales_order_id is not null then
    new.customer_id := (select customer_id from public.sales_orders where id = new.sales_order_id);
  end if;
  if new.customer_id is null and new.phone is not null then
    new.customer_id := public._ensure_route_customer(new.tenant_id, new.client_name, new.phone, new.address, new.city);
  end if;
  if new.customer_id is null and nullif(trim(coalesce(new.client_name, '')), '') is not null then
    select array_agg(cp.id) into _ids from public.customer_profiles cp
    where cp.tenant_id = new.tenant_id and lower(trim(cp.full_name)) = lower(trim(new.client_name));
    if _ids is not null and array_length(_ids, 1) = 1 then new.customer_id := _ids[1]; end if;
  end if;
  return new;
end $function$;

-- 2) 82a08498 + 1ee771e9 — get_employee_performance explica anomalías en vez de solo exponerlas.
--    - status: deriva estado del empleado (activo/inactivo/pendiente) desde profiles.status,
--      para explicar un laborCost sin actividad (Johanny: aprobada, $443 nómina, 0 paradas en oct).
--    - laborCostNoActivity: bandera laborCost>0 sin ninguna parada en el rango.
--    - incomeWithoutCompletion: ingreso ligado a paradas NO marcadas 'Completada' (cobrado-pero-
--      pendiente) — explica incomeCollected>0 con 0 completadas (Roy: $1,060 en parada 'Pendiente').
create or replace function public.get_employee_performance(p_from date, p_to date)
returns jsonb
language sql
stable security definer
set search_path to 'public'
as $function$
with g as (
  select case when public.can_access_module('reports','view') then public.current_tenant() else null end as tid,
         public.is_coo_or_above() as allsee
)
select coalesce(jsonb_agg(jsonb_build_object(
  'employeeId', id, 'name', full_name,
  'completed', completed, 'notAttended', not_attended,
  'stops', completed + not_attended,
  'collectionRate', case when (completed + not_attended) > 0
                         then round(100.0 * completed / (completed + not_attended), 1) else 0 end,
  'incomeCollected', income_collected, 'suppliesUsed', supplies_used, 'laborCost', labor_cost,
  'status', case when profile_status = 'rejected' then 'inactivo'
                 when profile_status = 'pending' then 'pendiente' else 'activo' end,
  'laborCostNoActivity', (labor_cost > 0 and (completed + not_attended) = 0),
  'incomeWithoutCompletion', income_no_completion
) order by income_collected desc), '[]'::jsonb)
from (
  select p.id, p.full_name, p.status as profile_status,
    (select count(*) from route_stops s join service_routes r on r.id = s.route_id
      where r.assigned_to = p.id and r.tenant_id = (select tid from g)
        and r.route_date between p_from and p_to and s.status = 'Completada') as completed,
    (select count(*) from route_stops s join service_routes r on r.id = s.route_id
      where r.assigned_to = p.id and r.tenant_id = (select tid from g)
        and r.route_date between p_from and p_to and s.status = 'No atendido') as not_attended,
    (select coalesce(sum(s.actual_amount), 0) from route_stops s join service_routes r on r.id = s.route_id
      where r.assigned_to = p.id and r.tenant_id = (select tid from g)
        and r.route_date between p_from and p_to and s.linked_income_id is not null) as income_collected,
    (select coalesce(sum(s.actual_amount), 0) from route_stops s join service_routes r on r.id = s.route_id
      where r.assigned_to = p.id and r.tenant_id = (select tid from g)
        and r.route_date between p_from and p_to and s.linked_income_id is not null
        and s.status <> 'Completada') as income_no_completion,
    (select coalesce(sum(im.quantity), 0) from inventory_movements im
       join route_stops s on s.id = im.linked_stop_id join service_routes r on r.id = s.route_id
      where r.assigned_to = p.id and im.tenant_id = (select tid from g)
        and im.movement_date between p_from and p_to and im.deleted_at is null) as supplies_used,
    (select coalesce(sum(coalesce(nullif(pay.total_employer_cost, 0), pay.amount)), 0) from payroll pay
      where pay.employee_id = p.id and pay.tenant_id = (select tid from g)
        and pay.pay_date between p_from and p_to and pay.deleted_at is null) as labor_cost
  from profiles p
  where p.tenant_id = (select tid from g)
    and ((select allsee from g) or p.id = auth.uid())
) e
$function$;
