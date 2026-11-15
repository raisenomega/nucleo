-- R8 · "Total facturado" por cliente REAL (cierra el hueco del portal/Clientes).
-- Antes: la columna sumaba solo tenant_landing_orders pagadas (canal web, ~4% del dinero) → 220 clientes
-- de ruta que pagaron $51,120 salían en $0. La atribución ya existe (R1: income.customer_id 100% ligado).
-- Este RPC devuelve SOLO el agregado por cliente (sin exponer líneas de income) de TODOS los canales.
create or replace function public.get_customer_billing()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(customer_id::text, total), '{}'::jsonb)
  from (
    select customer_id, sum(amount) total
    from public.income
    where tenant_id = current_tenant() and deleted_at is null and customer_id is not null
    group by customer_id
  ) r;
$$;
revoke all on function public.get_customer_billing() from public, anon;
grant execute on function public.get_customer_billing() to authenticated;
