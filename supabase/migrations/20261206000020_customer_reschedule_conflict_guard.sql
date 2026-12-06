-- OPS-1 (auditoría E2E 2026-12-06): customer_reschedule_appointment (portal del cliente) validaba status y
-- rango pero NO solape ni ventana bloqueada → un cliente podía reagendar su cita encima de otra ya existente
-- (doble-booking) o dentro de un periodo bloqueado. El camino de staff (save_appointment, migr 137) sí valida
-- ambos. Fix: añadir los mismos 2 guards (conflict + blocked) antes del UPDATE, con idéntica semántica de
-- solape (a.starts_at < _ends and a.ends_at > _starts) sobre citas 'agendada'/'confirmada' del mismo tenant,
-- excluyendo la propia cita. La función ya resuelve propiedad vía _customer_appointment (email+customer_profile).
-- La UI del portal ya trata cualquier status != 'ok' como rechazo (no refresca), así que no requiere cambios.

begin;

create or replace function public.customer_reschedule_appointment(_id uuid, _starts timestamptz, _ends timestamptz)
  returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare _a public.appointments;
begin
  select * into _a from public._customer_appointment(_id);
  if _a.id is null then return jsonb_build_object('status','error','code','not_found'); end if;
  if _a.status in ('completada','cancelada') then return jsonb_build_object('status','error','code','invalid_status'); end if;
  if _ends <= _starts then return jsonb_build_object('status','error','code','bad_range'); end if;
  if exists (select 1 from public.appointments a where a.tenant_id=_a.tenant_id and a.status in ('agendada','confirmada')
      and a.id <> _a.id and a.starts_at < _ends and a.ends_at > _starts) then
    return jsonb_build_object('status','error','code','conflict'); end if;
  if exists (select 1 from public.blocked_periods b where b.tenant_id=_a.tenant_id and b.starts_at < _ends and b.ends_at > _starts) then
    return jsonb_build_object('status','error','code','blocked'); end if;
  update public.appointments set starts_at=_starts, ends_at=_ends, status='agendada', updated_at=now() where id=_id;
  return jsonb_build_object('status','ok');
end $$;

commit;
