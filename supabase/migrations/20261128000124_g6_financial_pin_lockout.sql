-- ============================================================================
-- G6 (follow-up) · LOCKOUT DEL PIN REAL DE FinancialGate (FORTRESS) — FIX DE RAÍZ (solo-BD).
-- Idempotente. El dueño aplica. Verificado objeto-vivo (read-only, 2026-11-28).
--
-- Defecto: verify_my_pin(pin) era LANGUAGE sql STABLE sin tope de intentos → un usuario con la
--   sesión ya iniciada podía brute-forcear su propio PIN de Contabilidad/Nómina (bcrypt lo ralentiza,
--   pero sin lockout). El PIN gatea solo al PROPIO auth.uid() → el lockout afecta solo a esa cuenta
--   (sin DoS a terceros, a diferencia del PIN demo compartido, que por eso NO se toca).
--
-- RAÍZ: contador de fallos + bloqueo temporal en profiles. 5 fallos → 15 min bloqueado. Acierto o
--   set_my_pin → resetea. Devuelve boolean (compat con pin.tsx / AccountingLockGate: un bloqueo = false).
-- ============================================================================

alter table public.profiles add column if not exists pin_fail_count int not null default 0;
alter table public.profiles add column if not exists pin_locked_until timestamptz;

create or replace function public.verify_my_pin(pin text)
 returns boolean language plpgsql volatile security definer
 set search_path to 'public', 'extensions'
as $function$
declare _hash text; _locked timestamptz; _n int;
begin
  select pin_hash, pin_locked_until, pin_fail_count into _hash, _locked, _n
    from public.profiles where id = auth.uid();
  if _hash is null then return false; end if;                 -- sin PIN configurado
  if _locked is not null and _locked > now() then return false; end if;  -- bloqueado
  if _hash = crypt(pin, _hash) then
    update public.profiles set pin_fail_count = 0, pin_locked_until = null where id = auth.uid();
    return true;
  end if;
  update public.profiles
    set pin_fail_count = coalesce(_n,0) + 1,
        pin_locked_until = case when coalesce(_n,0) + 1 >= 5 then now() + interval '15 minutes'
                                else pin_locked_until end
    where id = auth.uid();
  return false;
end $function$;

-- set_my_pin: al (re)definir el PIN, limpiar cualquier lockout/contador.
create or replace function public.set_my_pin(new_pin text)
 returns void language sql security definer
 set search_path to 'public', 'extensions'
as $function$
  update public.profiles
    set pin_hash = crypt(new_pin, gen_salt('bf')), pin_must_change = false,
        pin_fail_count = 0, pin_locked_until = null
  where id = auth.uid();
$function$;

-- VERIFICACIÓN (tras aplicar):
--   -- (a) columnas y función VOLATILE:
--   select (select provolatile from pg_proc where proname='verify_my_pin') as vol,  -- 'v'
--          (select count(*) from information_schema.columns where table_name='profiles'
--             and column_name in ('pin_fail_count','pin_locked_until')) as cols;     -- 2
--   -- (b) 5 PINs malos seguidos → el 6º intento (aun con el correcto) devuelve false por 15 min;
--   --     set_my_pin(nuevo) limpia el lockout.
