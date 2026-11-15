-- Fase 1a — Consistencia de cliente en CxC (AR) + leyenda de totales.
-- Cierra backlog: eaf38ff0 (get_ar_aging no vincula cliente con dueño identificado),
-- 28a987f0 (get_ar_aging vs get_accounts_receivable resuelven distinto el mismo stop),
-- 30cc6dc6 (total_due vs total_outstanding ambiguo en el JSON que leen los agentes).
-- Regla única de resolución de nombre: coalesce(customer_profiles.full_name via customer_id,
-- route_stops.client_name, 'Sin cliente'). Agrupación por nombre cuando no hay customer_id,
-- para que clientes distintos sin vínculo NO se colapsen en un solo "Sin cliente".
-- Solo lectura: no muta datos; CREATE OR REPLACE conserva firmas y todas las llaves existentes.

-- 1) get_accounts_receivable: resolver clientName con la MISMA precedencia que get_ar_aging.
create or replace function public.get_accounts_receivable(p_month date default current_date)
returns jsonb
language sql
stable security definer
set search_path to 'public'
as $function$
  with ar as (
    select s.id as "stopId",
      coalesce(cp.full_name, s.client_name, '—') as "clientName", s.phone,
      s.estimated_amount as amount, r.route_date as "routeDate",
      coalesce(p.full_name, '—') as "assignedTo", s.notes as reason
    from route_stops s
      join service_routes r on r.id = s.route_id
      left join profiles p on p.id = r.assigned_to
      left join customer_profiles cp on cp.id = s.customer_id
    where s.pending_collection = true
      and r.tenant_id = current_tenant()
      and r.route_date <= p_month
    order by r.route_date desc
  )
  select jsonb_build_object(
    'total_pending', coalesce((select sum(amount) from ar), 0),
    'count', (select count(*) from ar),
    'items', coalesce((select jsonb_agg(to_jsonb(t)) from ar t), '[]'::jsonb)
  );
$function$;

-- 2) get_ar_aging: misma precedencia de nombre + agrupar por nombre cuando no hay customer_id
--    (facturas y paradas de campo) + leyenda explícita de los tres totales.
create or replace function public.get_ar_aging()
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare _tenant uuid := current_tenant(); _result jsonb;
  _field_total numeric; _field_by_customer jsonb; _field_stops jsonb;
begin
  if not public.can_access_module('billing','view') then raise exception 'NOT_AUTHORIZED'; end if;
  with open_invoices as (
    select i.customer_id, i.balance as amt,
      coalesce(cp.full_name, i.client_name, 'Sin cliente') as customer_name,
      case
        when i.due_date >= current_date then 'current'
        when current_date - i.due_date <= 30 then 'b1_30'
        when current_date - i.due_date <= 60 then 'b31_60'
        when current_date - i.due_date <= 90 then 'b61_90'
        else 'b90_plus' end as bucket
    from public.invoices i
    left join public.customer_profiles cp on cp.id = i.customer_id
    where i.tenant_id = _tenant and i.status not in ('paid','cancelled','draft')
  ), per_customer as (
    -- Agrupa por customer_id cuando existe (nombre constante); si no, el nombre separa
    -- cada cliente, para no colapsar clientes distintos sin vínculo en un solo "Sin cliente".
    select customer_id, customer_name, sum(amt) as outstanding
    from open_invoices
    group by customer_id, customer_name
  )
  select jsonb_build_object(
    'buckets', (select jsonb_build_object(
      'current', coalesce(sum(amt) filter (where bucket='current'),0),
      'b1_30', coalesce(sum(amt) filter (where bucket='b1_30'),0),
      'b31_60', coalesce(sum(amt) filter (where bucket='b31_60'),0),
      'b61_90', coalesce(sum(amt) filter (where bucket='b61_90'),0),
      'b90_plus', coalesce(sum(amt) filter (where bucket='b90_plus'),0)) from open_invoices),
    'total_outstanding', (select coalesce(sum(amt),0) from open_invoices),
    'by_customer', coalesce((select jsonb_agg(jsonb_build_object(
      'customer_id', customer_id, 'customer_name', customer_name, 'outstanding', outstanding)
      order by outstanding desc) from per_customer), '[]'::jsonb)
  ) into _result;

  select coalesce(sum(s.estimated_amount), 0) into _field_total
  from public.route_stops s
  where s.tenant_id = _tenant and s.pending_collection = true and s.deleted_at is null;

  select coalesce(jsonb_agg(jsonb_build_object(
      'customer_id', g.customer_id, 'customer_name', g.customer_name, 'amount', g.amt) order by g.amt desc), '[]'::jsonb)
  into _field_by_customer
  from (
    select s.customer_id,
      coalesce(cp.full_name, s.client_name, 'Sin cliente') as customer_name,
      sum(s.estimated_amount) as amt
    from public.route_stops s
    left join public.customer_profiles cp on cp.id = s.customer_id
    where s.tenant_id = _tenant and s.pending_collection = true and s.deleted_at is null
    group by s.customer_id, coalesce(cp.full_name, s.client_name, 'Sin cliente')
  ) g;

  select coalesce(jsonb_agg(jsonb_build_object(
      'stop_id', s.id, 'customer_name', coalesce(cp.full_name, s.client_name, 'Sin cliente'),
      'amount', s.estimated_amount, 'service_type', s.service_type, 'route_date', r.route_date,
      'address', s.address) order by r.route_date desc), '[]'::jsonb)
  into _field_stops
  from public.route_stops s
    join public.service_routes r on r.id = s.route_id
    left join public.customer_profiles cp on cp.id = s.customer_id
  where s.tenant_id = _tenant and s.pending_collection = true and s.deleted_at is null;

  return _result || jsonb_build_object(
    'field_debt_total', _field_total,
    'field_debt_by_customer', _field_by_customer,
    'field_debt_stops', _field_stops,
    'total_due', coalesce((_result->>'total_outstanding')::numeric, 0) + _field_total,
    'legend', jsonb_build_object(
      'total_outstanding', 'AR tradicional: suma de balances de facturas abiertas. NO incluye deuda de campo.',
      'field_debt_total', 'Deuda de campo: cobros pendientes de paradas de ruta aun no facturados.',
      'total_due', 'Total adeudado = total_outstanding + field_debt_total (la cifra que debe cobrarse completa).'));
end $function$;
