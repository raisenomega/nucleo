-- C · get_inventory_dashboard: agrega MERMA del mes + CAPITAL MUERTO / sobre-stock (rotación lenta).
-- Cierra el residual del 1x1 (#12 Inventario): el tablero solo exponía bajo-stock, así que el agente no
-- podía ver "capital muerto" ni merma (aunque la persona/tool los anunciaban). Ahora:
--   - merma_month / merma_items: movimientos movement_type='merma' del mes en curso (valor + desglose).
--   - dead_capital_value: valor de ítems PARADOS (stock>0 y 0 salidas en 90 días) = capital muerto honesto.
--   - dead_capital_items: parados + LENTOS (sobre-stock: >=6 meses de cobertura), con estado y meses de cobertura.
-- Todo lo demás del payload se preserva byte-a-byte. Mismo guard can_access_module('inventory','view').

create or replace function public.get_inventory_dashboard()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare _t uuid := current_tenant();
begin
  if not public.can_access_module('inventory','view') then return '{}'::jsonb; end if;
  return jsonb_build_object(
    'total_items', (select count(*) from public.inventory_items where tenant_id = _t),
    'total_value', (select coalesce(sum(stock * coalesce(avg_cost, unit_cost, 0)), 0) from public.inventory_items where tenant_id = _t),
    'low_stock', (select count(*) from public.inventory_items where tenant_id = _t and min_stock > 0 and stock <= min_stock),
    'expiring_lots', (select count(*) from public.inventory_lots where tenant_id = _t and status = 'available' and expiry_date is not null and expiry_date <= current_date + 30),
    'cogs_month', (select coalesce(sum(coalesce(cogs_total, quantity * coalesce(unit_cost, 0))), 0) from public.inventory_movements
      where tenant_id = _t and movement_type in ('venta_publica','salida') and deleted_at is null and movement_date >= date_trunc('month', current_date)),
    'top_consumed', coalesce((select jsonb_agg(x order by x.qty desc) from (
      select i.name, sum(m.quantity) as qty from public.inventory_movements m join public.inventory_items i on i.id = m.item_id
      where m.tenant_id = _t and m.movement_type in ('venta_publica','salida') and m.deleted_at is null and m.movement_date >= date_trunc('month', current_date)
      group by i.name order by sum(m.quantity) desc limit 5) x), '[]'::jsonb),
    'by_warehouse', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'value', value) order by value desc) from (
      select w.name, round(sum(s.quantity * coalesce(i.avg_cost, i.unit_cost, 0)), 2) as value
      from public.inventory_stock s join public.warehouses w on w.id = s.warehouse_id join public.inventory_items i on i.id = s.item_id
      where s.tenant_id = _t group by w.name) wv), '[]'::jsonb),
    'low_stock_items', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'stock', stock, 'min', min_stock)) from (
      select name, stock, min_stock from public.inventory_items where tenant_id = _t and min_stock > 0 and stock <= min_stock order by (stock - min_stock) limit 20) ls), '[]'::jsonb),
    'expiring_list', coalesce((select jsonb_agg(x) from (
      select jsonb_build_object('name', i.name, 'lot', l.lot_number, 'expiry', l.expiry_date) as x
      from public.inventory_lots l join public.inventory_items i on i.id = l.item_id
      where l.tenant_id = _t and l.status = 'available' and l.expiry_date is not null and l.expiry_date <= current_date + 30
      order by l.expiry_date limit 20) el), '[]'::jsonb),
    -- MERMA del mes en curso (valor + desglose por artículo).
    'merma_month', (select round(coalesce(sum(coalesce(cogs_total, quantity * coalesce(unit_cost, 0))), 0), 2) from public.inventory_movements
      where tenant_id = _t and movement_type = 'merma' and deleted_at is null and movement_date >= date_trunc('month', current_date)),
    'merma_items', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'qty', qty, 'value', value) order by value desc) from (
      select i.name, sum(m.quantity) as qty, round(sum(coalesce(m.cogs_total, m.quantity * coalesce(m.unit_cost, 0))), 2) as value
      from public.inventory_movements m join public.inventory_items i on i.id = m.item_id
      where m.tenant_id = _t and m.movement_type = 'merma' and m.deleted_at is null and m.movement_date >= date_trunc('month', current_date)
      group by i.name order by 3 desc limit 10) mm), '[]'::jsonb),
    -- CAPITAL MUERTO: valor de ítems PARADOS (stock>0 y 0 salidas en 90 días).
    'dead_capital_value', (select round(coalesce(sum(case when q.out90 = 0 then q.val else 0 end), 0), 2) from (
      select i.stock * coalesce(i.avg_cost, i.unit_cost, 0) as val, coalesce(mv.out90, 0) as out90
      from public.inventory_items i
      left join lateral (select sum(m.quantity) as out90 from public.inventory_movements m
        where m.item_id = i.id and m.tenant_id = i.tenant_id and m.movement_type in ('venta_publica','salida')
          and m.deleted_at is null and m.movement_date >= current_date - 90) mv on true
      where i.tenant_id = _t and i.stock > 0) q),
    -- Detalle: parados (0 movimiento) + LENTOS (sobre-stock, >=6 meses de cobertura), con estado y cobertura.
    'dead_capital_items', coalesce((select jsonb_agg(jsonb_build_object(
        'name', name, 'stock', stock, 'value', val, 'out_90d', out90,
        'months_cover', case when out90 = 0 then null else round(stock / (out90 / 3.0), 1) end,
        'estado', case when out90 = 0 then 'parado' else 'lento' end) order by val desc) from (
      select i.name, i.stock, round(i.stock * coalesce(i.avg_cost, i.unit_cost, 0), 2) as val, coalesce(mv.out90, 0) as out90
      from public.inventory_items i
      left join lateral (select sum(m.quantity) as out90 from public.inventory_movements m
        where m.item_id = i.id and m.tenant_id = i.tenant_id and m.movement_type in ('venta_publica','salida')
          and m.deleted_at is null and m.movement_date >= current_date - 90) mv on true
      where i.tenant_id = _t and i.stock > 0 and i.stock * coalesce(i.avg_cost, i.unit_cost, 0) > 0
        and (coalesce(mv.out90, 0) = 0 or i.stock / (nullif(coalesce(mv.out90, 0), 0) / 3.0) >= 6)
      order by val desc limit 10) dc), '[]'::jsonb));
end $$;
