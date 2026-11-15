-- R1 · Maestro de clientes único + atribución de ruta (ver docs-nucleo/AUDIT-FLUJO-VENTA.md, decisión 1).
-- El 88% del dinero entra por rutas pero 84% de paradas y 95% de ingresos quedaban SIN cliente: la migr 237
-- decidió NUNCA crear perfiles de campo. Por decisión del dueño (15-nov) se revierte: auto-crear perfil
-- LIGERO desde los campos que el empleado YA llena (no toca modales), con etiqueta honesta source='route',
-- visible en Clientes. + income.customer_id (nueva col) para atribuir cada cobro. + backfill.

-- 0. Permitir la etiqueta honesta source='route' (el CHECK existente no la incluía).
alter table public.customer_profiles drop constraint if exists customer_profiles_source_check;
alter table public.customer_profiles add constraint customer_profiles_source_check
  check (source = any (array['manual','portal','landing_order','lead','import','route']));

-- 1. Esquema: atribución del ingreso al cliente.
alter table public.income add column if not exists customer_id uuid references public.customer_profiles(id) on delete set null;
create index if not exists idx_income_customer on public.income(customer_id);

-- 2. Resolver-o-crear perfil ligero de campo. Match por teléfono (≥7 dígitos); si no existe, crea ligero.
create or replace function public._ensure_route_customer(_tenant uuid, _name text, _phone text, _address text, _city text)
returns uuid language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
  if nullif(trim(coalesce(_name,'')),'') is null then return null; end if;
  _id := public._resolve_customer_by_phone(_tenant, _phone);
  if _id is not null then return _id; end if;
  insert into public.customer_profiles(tenant_id, full_name, display_name, phone, address, city, source, is_active)
    values(_tenant, trim(_name), trim(_name), nullif(trim(coalesce(_phone,'')),''),
           nullif(trim(coalesce(_address,'')),''), nullif(trim(coalesce(_city,'')),''), 'route', true)
    returning id into _id;
  return _id;
end $$;
revoke execute on function public._ensure_route_customer(uuid,text,text,text,text) from public, anon, authenticated;

-- 3. Trigger autolink: de SOLO-resolver a RESOLVER-O-CREAR → cada parada nueva nace con cliente.
create or replace function public._route_stop_autolink_customer()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.customer_id is null then
    new.customer_id := public._ensure_route_customer(new.tenant_id, new.client_name, new.phone, new.address, new.city);
  end if;
  return new;
end $$;
-- (el trigger trg_route_stop_autolink BEFORE INSERT ya apunta a esta función — no se recrea)

-- 4. record_stop_payment: el income hereda customer_id + client_reference de la parada (resto igual).
create or replace function public.record_stop_payment(p_stop_id uuid, p_amount numeric, p_payment_method_id uuid default null::uuid, p_received numeric default null::numeric, p_change numeric default null::numeric, p_evidence jsonb default '[]'::jsonb)
returns void language plpgsql security definer set search_path to 'public' as $$
declare _s public.route_stops%rowtype; _r public.service_routes%rowtype; _cat uuid; _pm uuid; _inc uuid;
begin
  select * into _s from public.route_stops where id = p_stop_id;
  if not found then raise exception 'stop not found'; end if;
  select * into _r from public.service_routes where id = _s.route_id;
  if not (public.can_access_module('routes','edit') or _r.created_by = auth.uid() or _r.assigned_to = auth.uid())
    then raise exception 'not authorized'; end if;
  if _s.linked_income_id is not null then raise exception 'Cobro ya registrado'; end if;
  _pm := p_payment_method_id;
  if _pm is null then
    select id into _pm from public.categories where tenant_id = current_tenant() and kind = 'payment_method' and label = 'Efectivo' limit 1;
    if _pm is null then insert into public.categories(tenant_id,kind,label,sort) values (current_tenant(),'payment_method','Efectivo',90) returning id into _pm; end if;
  end if;
  if coalesce(p_amount,0) > 0 then
    select id into _cat from public.categories where tenant_id = current_tenant() and kind = 'income' and label = 'Servicio de ruta' limit 1;
    if _cat is null then insert into public.categories(tenant_id,kind,label,sort) values (current_tenant(),'income','Servicio de ruta',90) returning id into _cat; end if;
    insert into public.income(tenant_id,category_id,payment_method_id,amount,income_date,notes,evidence_urls,created_by,customer_id,client_reference)
      values (current_tenant(),_cat,_pm,p_amount,_r.route_date,
        'Ruta: '||coalesce(_s.client_name,'')||' - '||coalesce(_s.service_type,''), p_evidence, auth.uid(),
        _s.customer_id, nullif(trim(coalesce(_s.client_name,'')),''))
      returning id into _inc;
  end if;
  update public.route_stops set actual_amount=p_amount, payment_method_id=_pm,
    amount_received=p_received, change_amount=p_change, evidence_urls=p_evidence,
    pending_collection=false, linked_income_id=_inc where id=p_stop_id;
end $$;

-- 5. BACKFILL (una vez; el orden importa).
-- 5a. Ligar paradas huérfanas cuyo teléfono YA matchea un cliente existente (las 7 colisiones — no duplicar).
update public.route_stops rs set customer_id = cp.id, updated_at = now()
from public.customer_profiles cp
where rs.customer_id is null and rs.deleted_at is null and rs.tenant_id = cp.tenant_id
  and length(regexp_replace(coalesce(rs.phone,''),'\D','','g')) >= 7
  and regexp_replace(coalesce(rs.phone,''),'\D','','g') = regexp_replace(coalesce(cp.phone,''),'\D','','g');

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

-- 5c. Ligar las paradas huérfanas restantes a su perfil de campo (por teléfono, luego por nombre; mismo tenant).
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
