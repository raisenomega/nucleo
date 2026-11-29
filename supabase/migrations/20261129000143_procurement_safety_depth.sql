-- DESTAPAR PROFUNDIDAD de Procurement y Safety (su calidad estaba capada por DATA thin, no por el modelo).
-- Ambas RPCs se enriquecen SOLO con lo que ya existe (retrocompatible: se AGREGAN campos, no se quita nada):
--   · get_procurement_snapshot: sobrepago en $ real (cantidad × diferencia vs promedio), % de concentración
--     por proveedor, gasto total y gasto SIN proveedor como campos de primera clase.
--   · get_safety_snapshot: roster real de personas + equipos + certs-en-archivo, para que el agente arme la
--     matriz "quién necesita qué cert" aun con las tablas de certs/incidentes vacías (en vez de hablar genérico).

begin;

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
    tot as ( select coalesce(sum(spend), 0) as total from sup ),
    po as (
      select p.order_number, coalesce(s.name, 'Sin proveedor') as supplier_name, p.status,
        p.expected_at::date as expected, p.total_cost
      from public.inventory_purchase_orders p left join public.inventory_suppliers s on s.id = p.supplier_id
      where p.tenant_id = _t and p.status in ('ordered', 'partial')
    ),
    price as (
      select item_name,
        (array_agg(unit_cost order by movement_date desc))[1] as latest_cost,
        (array_agg(quantity  order by movement_date desc))[1] as latest_qty,
        round(avg(unit_cost), 2) as avg_cost, count(*) as n,
        round(sum(quantity * unit_cost), 2) as item_spend
      from ent group by item_name
    )
    select jsonb_build_object(
      'window_days', p_days,
      'total_spend', (select total from tot),
      'unattributed_spend', (select coalesce(sum(spend), 0) from sup where supplier_name is null),
      'suppliers', (select coalesce(jsonb_agg(jsonb_build_object('supplier', coalesce(supplier_name, 'Sin proveedor'),
        'spend', spend, 'pct_of_spend', round(spend / nullif((select total from tot), 0) * 100, 1),
        'entries', entries, 'items', items, 'lead_time_days', lead_time_days,
        'payment_terms', payment_terms) order by spend desc), '[]'::jsonb) from sup),
      'open_pos', (select coalesce(jsonb_agg(jsonb_build_object('order_number', order_number, 'supplier', supplier_name,
        'status', status, 'expected', expected, 'total_cost', total_cost) order by expected), '[]'::jsonb) from po),
      'open_pos_total', (select coalesce(sum(total_cost), 0) from po),
      'price_alerts', (select coalesce(jsonb_agg(jsonb_build_object('item', item_name, 'latest_cost', latest_cost,
        'avg_cost', avg_cost, 'increase_pct', round((latest_cost / nullif(avg_cost, 0) - 1) * 100),
        'latest_qty', latest_qty, 'item_spend', item_spend,
        'overpay_usd', round(coalesce(latest_qty, 0) * (latest_cost - avg_cost), 2))
        order by coalesce(latest_qty, 0) * (latest_cost - avg_cost) desc), '[]'::jsonb)
        from price where n >= 2 and latest_cost > avg_cost * 1.05)
    ));
  end;
$$;
revoke all on function public.get_procurement_snapshot(int) from public, anon;
grant execute on function public.get_procurement_snapshot(int) to authenticated;

create or replace function public.get_safety_snapshot(p_days int default 90)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _t uuid := current_tenant(); _res jsonb;
begin
  select jsonb_build_object(
    'window_days', p_days,
    -- Roster + equipos + certs-en-archivo: el agente arma la matriz "quién necesita qué" aun sin certs cargadas.
    'roster_count', (select count(*) from public.profiles where tenant_id = _t),
    'certs_on_file', (select count(*) from public.employee_certifications where tenant_id = _t),
    'roster', (select coalesce(jsonb_agg(jsonb_build_object('employee', full_name) order by full_name), '[]'::jsonb)
      from public.profiles where tenant_id = _t and full_name is not null),
    'equipment', (select coalesce(jsonb_agg(jsonb_build_object('asset', coalesce(name, asset_type)) order by coalesce(name, asset_type)), '[]'::jsonb)
      from public.tenant_assets where tenant_id = _t),
    'expired_certs', (select coalesce(jsonb_agg(jsonb_build_object(
        'employee', p.full_name, 'certification', ec.certification_name,
        'expired_on', ec.expiration_date, 'days_expired', current_date - ec.expiration_date) order by ec.expiration_date), '[]'::jsonb)
      from public.employee_certifications ec join public.profiles p on p.id = ec.profile_id
      where ec.tenant_id = _t and ec.expiration_date is not null and ec.expiration_date < current_date),
    'expiring_certs', (select coalesce(jsonb_agg(jsonb_build_object(
        'employee', p.full_name, 'certification', ec.certification_name,
        'expires_on', ec.expiration_date, 'days_left', ec.expiration_date - current_date) order by ec.expiration_date), '[]'::jsonb)
      from public.employee_certifications ec join public.profiles p on p.id = ec.profile_id
      where ec.tenant_id = _t and ec.expiration_date between current_date and current_date + 30),
    'recent_incidents', (select coalesce(jsonb_agg(jsonb_build_object(
        'employee', p.full_name, 'date', o.created_at::date, 'notes', o.notes,
        'follow_up', o.follow_up_date) order by o.created_at desc), '[]'::jsonb)
      from public.observations o join public.profiles p on p.id = o.employee_id
      where o.tenant_id = _t and o.category = 'INCIDENTE' and o.created_at >= current_date - p_days),
    'open_follow_ups', (select coalesce(jsonb_agg(jsonb_build_object(
        'employee', p.full_name, 'due', o.follow_up_date, 'notes', o.notes) order by o.follow_up_date), '[]'::jsonb)
      from public.observations o join public.profiles p on p.id = o.employee_id
      where o.tenant_id = _t and o.requires_follow_up and o.follow_up_date is not null and o.follow_up_date >= current_date)
  ) into _res;
  return _res;
end;
$$;
revoke all on function public.get_safety_snapshot(int) from public, anon;
grant execute on function public.get_safety_snapshot(int) to authenticated;

commit;
