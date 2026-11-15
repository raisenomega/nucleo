-- R5b · get_schedulable_sales_orders: órdenes de venta por cumplir (draft/confirmed, SIN parada de ruta),
-- con los datos para pre-cargar una parada. Para el picker del despachador (RouteForm) que cierra el loop
-- venta→ruta. Tenant-scoped, read-only.
create or replace function public.get_schedulable_sales_orders()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', so.id, 'order_number', so.order_number, 'customer_id', so.customer_id,
    'client_name', coalesce(nullif(trim(cp.display_name),''), nullif(trim(cp.full_name),''), nullif(trim(cp.company_name),''), '—'),
    'address', cp.address, 'city', cp.city,
    'service', (select string_agg(li.description, ', ') from public.sales_order_items li where li.sales_order_id = so.id),
    'estimated', so.total) order by so.created_at desc), '[]'::jsonb)
  from public.sales_orders so
  left join public.customer_profiles cp on cp.id = so.customer_id
  where so.tenant_id = current_tenant() and so.status in ('draft','confirmed')
    and not exists (select 1 from public.route_stops rs where rs.sales_order_id = so.id and rs.deleted_at is null);
$$;
revoke all on function public.get_schedulable_sales_orders() from public, anon;
grant execute on function public.get_schedulable_sales_orders() to authenticated;
