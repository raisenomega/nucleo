-- DIR-D-Pay-3 · my_directorio_bookings suma reserve_type + reserve_price (monto del servicio).
drop function if exists public.my_directorio_bookings();
create function public.my_directorio_bookings()
returns table(id uuid, pro_name text, pro_slug text, pro_avatar text, service_name text,
              starts_at timestamptz, ends_at timestamptz, status text, meeting_link text, notes text,
              reserve_type text, reserve_price numeric)
language sql
security definer
set search_path to 'public','directorio'
as $function$
  select pa.id, pr.display_name, pr.slug, pr.avatar_url,
         ps.name, pa.starts_at, pa.ends_at, pa.status, pa.meeting_link, pa.notes,
         ps.reserve_type, ps.reserve_price
  from directorio.pro_appointments pa
  join directorio.professionals pr on pr.user_id = pa.professional_id
  left join directorio.pro_services ps on ps.id = pa.service_id
  where pa.booker_user_id = auth.uid()
  order by pa.starts_at desc;
$function$;
revoke all on function public.my_directorio_bookings() from public;
grant execute on function public.my_directorio_bookings() to authenticated;
