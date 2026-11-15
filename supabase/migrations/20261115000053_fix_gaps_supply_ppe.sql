-- Corrección de gaps del Informe de Junta (auto-reportados por los agentes).
-- 2b0bc651 (geopolitica, HIGH): no tenía herramienta para ver la cadena de suministro interna.
-- 1eb3b28c (ma_valuation, MEDIUM): el balance no muestra PP&E aunque el negocio tiene activos.
-- El dato EXISTE (inventory_suppliers.country + tenant_assets.purchase_price/current_value);
-- faltaba exponérselo a los agentes. Solo lectura. (El gap de YoY-2025 no tiene fix: el negocio
-- arrancó en 2026; los agentes ya lo declaran honesto.)

-- 1) get_supply_chain_snapshot (geopolitica): proveedores con país de origen, categoría, lead time
--    y gasto, para aterrizar el riesgo de comercio en la cadena REAL del negocio.
create or replace function public.get_supply_chain_snapshot()
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare _t uuid := current_tenant(); _res jsonb;
begin
  if not public.can_access_module('inventory','view') then raise exception 'NOT_AUTHORIZED'; end if;
  with sup as (
    select s.id, s.name, coalesce(nullif(trim(s.country), ''), '(sin país)') as country, s.city,
      s.primary_category, s.lead_time_days, s.rating,
      coalesce((select sum(vb.total) from public.vendor_bills vb
        where vb.supplier_id = s.id and vb.tenant_id = _t and vb.deleted_at is null and vb.status <> 'voided'), 0) as spend
    from public.inventory_suppliers s
    where s.tenant_id = _t and s.is_active
  )
  select jsonb_build_object(
    'supplier_count', (select count(*) from sup),
    'domestic_suppliers', (select count(*) from sup where upper(country) in ('PR','PUERTO RICO','US','USA','UNITED STATES','EEUU','ESTADOS UNIDOS')),
    'foreign_suppliers', (select count(*) from sup where upper(country) not in ('PR','PUERTO RICO','US','USA','UNITED STATES','EEUU','ESTADOS UNIDOS','(SIN PAÍS)')),
    'suppliers', coalesce((select jsonb_agg(jsonb_build_object(
      'name', name, 'country', country, 'city', city, 'category', primary_category,
      'lead_time_days', lead_time_days, 'rating', rating, 'spend', spend) order by spend desc) from sup), '[]'::jsonb),
    'by_country', coalesce((select jsonb_agg(jsonb_build_object(
      'country', country, 'suppliers', c, 'spend', spend) order by spend desc)
      from (select country, count(*) c, sum(spend) spend from sup group by country) bc), '[]'::jsonb),
    'note', 'Proveedores REALES con país, categoría, lead time y gasto (vendor_bills). Riesgo de comercio: PR importa casi todo vía Jones Act (sobrecosto marítimo estructural) y los insumos metálicos (acero/aluminio/cobre) están bajo arancel Sección 232; un proveedor local puede, aun así, depender de insumos importados aguas arriba. Proveedor sin país registrado = no evaluable (pedir el dato, no asumir).'
  ) into _res;
  return _res;
end $function$;

grant execute on function public.get_supply_chain_snapshot() to authenticated;

-- 2) get_fixed_assets_snapshot (ma_valuation, contralor): activos operativos REALES con valor de
--    compra y valor actual, para que la valuación/balance no quede ciega al PP&E y se detecte si
--    está fuera de libros.
create or replace function public.get_fixed_assets_snapshot()
returns jsonb
language plpgsql
stable security definer
set search_path to 'public'
as $function$
declare _t uuid := current_tenant(); _res jsonb;
begin
  if not public.can_access_module('assets','view') then raise exception 'NOT_AUTHORIZED'; end if;
  with fa as (
    select a.name, a.asset_type, a.purchase_price, a.current_value, a.purchase_date,
      a.depreciation_method, a.salvage_value, a.status
    from public.tenant_assets a
    where a.tenant_id = _t and a.is_active
  )
  select jsonb_build_object(
    'asset_count', (select count(*) from fa),
    'total_purchase', coalesce((select sum(purchase_price) from fa), 0),
    'total_current_value', coalesce((select sum(current_value) from fa), 0),
    'total_depreciation', coalesce((select sum(greatest(coalesce(purchase_price,0) - coalesce(current_value,0), 0)) from fa), 0),
    'assets', coalesce((select jsonb_agg(jsonb_build_object(
      'name', name, 'type', asset_type, 'purchase_price', purchase_price, 'current_value', current_value,
      'purchase_date', purchase_date, 'depreciation_method', depreciation_method, 'status', status) order by current_value desc nulls last) from fa), '[]'::jsonb),
    'note', 'Activos operativos REALES (tenant_assets): valor de compra y valor actual (neto de depreciación). CLAVE para valuación y balance: verificar que estén CAPITALIZADOS como PP&E (activo no corriente) en el plan de cuentas. Si el balance general no muestra activos fijos por ~total_current_value, estos activos están FUERA DE LIBROS — registrarlos (asiento de activo fijo + depreciación acumulada); hasta entonces el balance subestima el patrimonio y la valuación por costo de reemplazo.'
  ) into _res;
  return _res;
end $function$;

grant execute on function public.get_fixed_assets_snapshot() to authenticated;
