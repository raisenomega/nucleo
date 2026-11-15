-- R1 tail · los 6 ingresos de ruta cuya parada fue borrada (sin route_stop ligado) quedaron sin cliente,
-- pero el nombre vive en notes ('Ruta: {nombre} - {servicio}'). Se atribuye por nombre: client_reference
-- desde el parse, y customer_id si hay un perfil con ese nombre en el tenant. Cierra R1 al 100%.

update public.income i set
  client_reference = coalesce(nullif(trim(i.client_reference),''), nullif(trim(substring(i.notes from 'Ruta:\s*(.*?)\s*-')),'')),
  customer_id = (select cp.id from public.customer_profiles cp
                 where cp.tenant_id = i.tenant_id
                   and lower(trim(cp.full_name)) = lower(trim(substring(i.notes from 'Ruta:\s*(.*?)\s*-')))
                 limit 1)
where i.customer_id is null and i.notes ilike 'Ruta:%' and i.deleted_at is null
  and not exists (select 1 from public.route_stops rs where rs.linked_income_id = i.id);
