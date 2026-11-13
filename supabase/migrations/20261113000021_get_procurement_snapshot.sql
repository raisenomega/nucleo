-- Procurement · panorama de compras (determinista, tenant-safe como los dashboards de inventario).
-- Gasto por proveedor + órdenes de compra abiertas + alertas de precio (ítems cuyo último costo de
-- entrada subió vs su promedio histórico). Lee inventory_movements/purchase_orders/suppliers reales.

create or replace function public.get_procurement_snapshot(p_days int default 180)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _t uuid := current_tenant();
begin
  return (
    with ent as (
      select m.item_id, i.name as item_name, m.supplier_id, m.unit_cost, m.quantity, m.movement_date
      from public.inventory_movements m join public.inventory_items i on i.id = m.item_id
      where m.tenant_id = _t and m.movement_type = 'entrada' and m.unit_cost is not null
        and m.movement_date >= current_date - p_days
    ),
    sup as (
      select e.supplier_id, s.name as supplier_name, s.lead_time_days, s.payment_terms,
        round(sum(e.quantity * e.unit_cost), 2) as spend, count(*) as entries, count(distinct e.item_id) as items
      from ent e left join public.inventory_suppliers s on s.id = e.supplier_id
      group by e.supplier_id, s.name, s.lead_time_days, s.payment_terms
    ),
    po as (
      select p.order_number, coalesce(s.name, 'Sin proveedor') as supplier_name, p.status,
        p.expected_at::date as expected, p.total_cost
      from public.inventory_purchase_orders p left join public.inventory_suppliers s on s.id = p.supplier_id
      where p.tenant_id = _t and p.status in ('ordered', 'partial')
    ),
    price as (
      select item_name, (array_agg(unit_cost order by movement_date desc))[1] as latest_cost,
        round(avg(unit_cost), 2) as avg_cost, count(*) as n
      from ent group by item_name
    )
    select jsonb_build_object(
      'window_days', p_days,
      'suppliers', (select coalesce(jsonb_agg(jsonb_build_object('supplier', coalesce(supplier_name, 'Sin proveedor'),
        'spend', spend, 'entries', entries, 'items', items, 'lead_time_days', lead_time_days,
        'payment_terms', payment_terms) order by spend desc), '[]'::jsonb) from sup),
      'open_pos', (select coalesce(jsonb_agg(jsonb_build_object('order_number', order_number, 'supplier', supplier_name,
        'status', status, 'expected', expected, 'total_cost', total_cost) order by expected), '[]'::jsonb) from po),
      'open_pos_total', (select coalesce(sum(total_cost), 0) from po),
      'price_alerts', (select coalesce(jsonb_agg(jsonb_build_object('item', item_name, 'latest_cost', latest_cost,
        'avg_cost', avg_cost, 'increase_pct', round((latest_cost / nullif(avg_cost, 0) - 1) * 100))
        order by (latest_cost / nullif(avg_cost, 0)) desc), '[]'::jsonb)
        from price where n >= 2 and latest_cost > avg_cost * 1.05)
    ));
  end;
$$;
revoke all on function public.get_procurement_snapshot(int) from public, anon;
grant execute on function public.get_procurement_snapshot(int) to authenticated;
