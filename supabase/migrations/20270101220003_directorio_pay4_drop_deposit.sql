-- DIR-Pay-4 · Eliminar el tipo de reserva 'deposit' del Directorio.
-- Servicios quedan: none / free / full. El precio se guarda ahora en 'full'
-- (antes se forzaba a null salvo en 'deposit' → un 'full' nunca guardaba monto).

-- 1) Migrar filas vivas deposit -> full (conserva el precio). Va PRIMERO para no violar el CHECK.
update directorio.pro_services set reserve_type = 'full' where reserve_type = 'deposit';

-- 2) Reescribir el CHECK sin 'deposit'.
alter table directorio.pro_services drop constraint if exists pro_services_reserve_type_check;
alter table directorio.pro_services
  add constraint pro_services_reserve_type_check
  check (reserve_type = any (array['none'::text, 'free'::text, 'full'::text]));

-- 3) pro_add_service: valida sin deposit, guarda precio en 'full'.
CREATE OR REPLACE FUNCTION public.pro_add_service(_name text, _duration_minutes integer, _reserve_type text, _reserve_price numeric)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'directorio'
AS $function$
declare _uid uuid := auth.uid();
begin
  if not exists (select 1 from directorio.professionals where user_id = _uid and status = 'active') then
    return 'no_profile';
  end if;
  if coalesce(btrim(_name), '') = '' then return 'empty_name'; end if;
  if coalesce(_reserve_type, '') not in ('none','free','full') then return 'bad_type'; end if;
  insert into directorio.pro_services(professional_id, name, duration_minutes, reserve_type, reserve_price)
  values (_uid, btrim(_name), greatest(coalesce(_duration_minutes, 30), 5),
          _reserve_type, case when _reserve_type = 'full' then _reserve_price else null end);
  return 'ok';
end;
$function$;
revoke all on function public.pro_add_service(_name text, _duration_minutes integer, _reserve_type text, _reserve_price numeric) from public;
grant execute on function public.pro_add_service(_name text, _duration_minutes integer, _reserve_type text, _reserve_price numeric) to authenticated;

-- 4) pro_update_service: idem.
CREATE OR REPLACE FUNCTION public.pro_update_service(_id uuid, _duration_minutes integer, _reserve_type text, _reserve_price numeric)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'directorio'
AS $function$
begin
  if coalesce(_reserve_type, '') not in ('none','free','full') then return 'bad_type'; end if;
  update directorio.pro_services
  set duration_minutes = greatest(coalesce(_duration_minutes, 30), 5),
      reserve_type = _reserve_type,
      reserve_price = case when _reserve_type = 'full' then _reserve_price else null end
  where id = _id and professional_id = auth.uid();
  if not found then return 'not_found'; end if;
  return 'ok';
end;
$function$;
revoke all on function public.pro_update_service(_id uuid, _duration_minutes integer, _reserve_type text, _reserve_price numeric) from public;
grant execute on function public.pro_update_service(_id uuid, _duration_minutes integer, _reserve_type text, _reserve_price numeric) to authenticated;
