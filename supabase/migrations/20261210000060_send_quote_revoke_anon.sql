-- HARDENING · Cotizaciones — mínimo privilegio en send_quote.
-- Al recrearse (migr 20261210000050 DROP+CREATE), Postgres re-otorgó EXECUTE a PUBLIC por defecto
-- → anon podía invocarla (mitigado por can_access_module('quotes','edit') que lanza "No autorizado",
-- pero contra el invariante de mínimo privilegio). Revocamos el grant PUBLIC/anon; queda SOLO authenticated.
revoke execute on function public.send_quote(uuid, text[], text, text) from public, anon;
grant  execute on function public.send_quote(uuid, text[], text, text) to authenticated;
