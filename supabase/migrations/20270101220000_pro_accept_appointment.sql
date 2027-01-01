-- DIR-D-Pay-1 · El pro acepta/actualiza SOLO estado + nota de una cita suya (ownership por professional_id).
create or replace function public.pro_accept_appointment(_id uuid, _status text, _notes text)
returns text
language plpgsql
security definer
set search_path to 'public','directorio'
as $function$
declare _n int;
begin
  if _status not in ('agendada','confirmada','completada','cancelada','no_show') then
    return 'bad_status';
  end if;
  update directorio.pro_appointments
     set status = _status, notes = _notes
   where id = _id and professional_id = auth.uid();
  get diagnostics _n = row_count;
  if _n = 0 then return 'not_found'; end if;
  return 'ok';
end;
$function$;
revoke all on function public.pro_accept_appointment(_id uuid, _status text, _notes text) from public;
grant execute on function public.pro_accept_appointment(_id uuid, _status text, _notes text) to authenticated;
