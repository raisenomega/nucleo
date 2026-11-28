-- G14 / FORTRESS re-escaneo contra código actual (control-evadible):
-- set_my_pin(new_pin) cambiaba el PIN del candado financiero y limpiaba el lockout SIN exigir el
-- PIN actual. Una sesión secuestrada podía re-setear el PIN (saltándose el gate de Contabilidad/
-- CxC/Nómina) y borrar el contador anti-fuerza-bruta de G6 simplemente llamando este RPC.
--
-- Fix: set_my_pin pasa a (new_pin, old_pin default null).
--   - Primer alta (sin pin_hash): no requiere old_pin (nada que verificar).
--   - Cambio de un PIN existente: exige old_pin correcto, con el MISMO lockout que verify_my_pin
--     (5 fallos -> 15 min) para que no sea una vía de fuerza bruta.
--   - admin_set_pin (recuperación por CEO) queda intacto: pone pin_must_change y el usuario cambia
--     su PIN pasando el temporal como old_pin.
-- Se DROPEA la versión de 1 argumento (si no, quedaría como overload insegura callable).

begin;

drop function if exists public.set_my_pin(text);

create or replace function public.set_my_pin(new_pin text, old_pin text default null)
 returns void
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
declare _hash text; _locked timestamptz; _n int;
begin
  select pin_hash, pin_locked_until, pin_fail_count into _hash, _locked, _n
    from public.profiles where id = auth.uid();
  if _hash is not null then                                    -- cambio de un PIN existente
    if _locked is not null and _locked > now() then raise exception 'PIN_LOCKED'; end if;
    if old_pin is null or _hash <> crypt(old_pin, _hash) then
      update public.profiles
        set pin_fail_count = coalesce(_n,0) + 1,
            pin_locked_until = case when coalesce(_n,0) + 1 >= 5 then now() + interval '15 minutes'
                                    else pin_locked_until end
        where id = auth.uid();
      raise exception 'WRONG_CURRENT_PIN';
    end if;
  end if;
  update public.profiles
    set pin_hash = crypt(new_pin, gen_salt('bf')), pin_must_change = false,
        pin_fail_count = 0, pin_locked_until = null
    where id = auth.uid();
end $function$;

revoke all on function public.set_my_pin(text, text) from public;
grant execute on function public.set_my_pin(text, text) to authenticated;

commit;
