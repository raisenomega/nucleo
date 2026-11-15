-- R1b · Correctivo de R1: el CHECK de customer_profiles.source no incluía 'route' → el backfill 5b de la
-- migr 033 falló y el trigger de R1 (ya vivo) rompería la creación de paradas nuevas. Esto agrega 'route'
-- al constraint y COMPLETA el backfill (5b/5c/5d; 5a ya corrió). Idempotente.

alter table public.customer_profiles drop constraint if exists customer_profiles_source_check;
alter table public.customer_profiles add constraint customer_profiles_source_check
  check (source = any (array['manual','portal','landing_order','lead','import','route']));

-- 5b. Crear perfil ligero por cada cliente de campo distinto aún huérfano (dedup por teléfono, luego nombre).
insert into public.customer_profiles(tenant_id, full_name, display_name, phone, address, city, source, is_active)
select tenant_id, nm, nm, ph, ad, ct, 'route', true
from (
  select distinct on (tenant_id, coalesce(nullif(regexp_replace(coalesce(phone,''),'\D','','g'),''), 'n:'||lower(trim(client_name))))
    tenant_id, trim(client_name) nm, nullif(trim(coalesce(phone,'')),'') ph,
    nullif(trim(coalesce(address,'')),'') ad, nullif(trim(coalesce(city,'')),'') ct
  from public.route_stops
  where customer_id is null and deleted_at is null and nullif(trim(client_name),'') is not null
  order by tenant_id, coalesce(nullif(regexp_replace(coalesce(phone,''),'\D','','g'),''), 'n:'||lower(trim(client_name))), created_at
) d;

-- 5c. Ligar las paradas huérfanas restantes a su perfil (por teléfono, luego por nombre; mismo tenant).
update public.route_stops rs set customer_id = cp.id, updated_at = now()
from public.customer_profiles cp
where rs.customer_id is null and rs.deleted_at is null and cp.source = 'route' and rs.tenant_id = cp.tenant_id
  and ( (length(regexp_replace(coalesce(rs.phone,''),'\D','','g')) >= 7
         and regexp_replace(coalesce(rs.phone,''),'\D','','g') = regexp_replace(coalesce(cp.phone,''),'\D','','g'))
     or (length(regexp_replace(coalesce(rs.phone,''),'\D','','g')) < 7
         and lower(trim(rs.client_name)) = lower(trim(cp.full_name))) );

-- 5d. Atribuir los ingresos de ruta: customer_id + client_reference desde su parada.
update public.income i set customer_id = rs.customer_id,
  client_reference = coalesce(nullif(trim(i.client_reference),''), nullif(trim(coalesce(rs.client_name,'')),''))
from public.route_stops rs
where rs.linked_income_id = i.id and i.customer_id is null and rs.customer_id is not null;
