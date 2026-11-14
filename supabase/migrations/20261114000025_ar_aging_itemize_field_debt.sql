-- Collector · get_ar_aging: itemizar la deuda de campo (route_stops con pending_collection).
-- Antes `field_debt_total` salía como suma única → el Collector veía $1,700 "sin dueño" y no podía
-- atribuirlos. Ahora devuelve también field_debt_by_customer (agrupado) y field_debt_stops (detalle),
-- igual que get_customer_ar. create or replace preserva el ACL existente (no se re-otorga execute).

create or replace function public.get_ar_aging()
 returns jsonb language plpgsql security definer set search_path to 'public' as $$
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
    select customer_id, max(customer_name) as customer_name, sum(amt) as outstanding
    from open_invoices group by customer_id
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

  -- Deuda de campo (route_stops pendientes de cobro): total + por cliente + detalle por parada.
  select coalesce(sum(s.estimated_amount), 0) into _field_total
  from public.route_stops s
  where s.tenant_id = _tenant and s.pending_collection = true and s.deleted_at is null;

  select coalesce(jsonb_agg(jsonb_build_object(
      'customer_id', g.customer_id, 'customer_name', g.customer_name, 'amount', g.amt) order by g.amt desc), '[]'::jsonb)
  into _field_by_customer
  from (
    select s.customer_id, coalesce(max(cp.full_name), 'Sin cliente') as customer_name, sum(s.estimated_amount) as amt
    from public.route_stops s
    left join public.customer_profiles cp on cp.id = s.customer_id
    where s.tenant_id = _tenant and s.pending_collection = true and s.deleted_at is null
    group by s.customer_id
  ) g;

  select coalesce(jsonb_agg(jsonb_build_object(
      'stop_id', s.id, 'customer_name', coalesce(cp.full_name, 'Sin cliente'), 'amount', s.estimated_amount,
      'service_type', s.service_type, 'route_date', r.route_date, 'address', s.address) order by r.route_date desc), '[]'::jsonb)
  into _field_stops
  from public.route_stops s
    join public.service_routes r on r.id = s.route_id
    left join public.customer_profiles cp on cp.id = s.customer_id
  where s.tenant_id = _tenant and s.pending_collection = true and s.deleted_at is null;

  return _result || jsonb_build_object(
    'field_debt_total', _field_total,
    'field_debt_by_customer', _field_by_customer,
    'field_debt_stops', _field_stops,
    'total_due', coalesce((_result->>'total_outstanding')::numeric, 0) + _field_total);
end $$;
