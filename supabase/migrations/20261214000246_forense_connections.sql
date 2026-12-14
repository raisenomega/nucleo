-- FF-13b · Hub del ecosistema en /forense (bloque 5 de la maqueta). RPC de CONEXIONES con su forma final.
-- NÚCLEO es el núcleo: el tenant ve si tiene conectado un CPA (Portal CPA), un decreto (Decretos Advisor) o un
-- listing (Legado), y desde ahí entrega su paquete. Esos productos hermanos AÚN NO existen → hoy la función
-- devuelve honesto connected=false para los tres. Cuando cada producto aterrice, SOLO se cambia el cuerpo de esta
-- función para leer su tabla fuente y voltear connected — la UI ya pinta estados reales sin tocarse (wire listo).
-- User-facing (authenticated, por current_tenant); sin anon; GOTCHA [[anon-execute-fail-secure]] → grant explícito.

create or replace function public.get_forense_connections()
returns jsonb language plpgsql security definer set search_path = public as $fn$
declare _t uuid := public.current_tenant();
begin
  if _t is null then
    return jsonb_build_object('cpa', jsonb_build_object('connected', false),
      'decretos', jsonb_build_object('connected', false), 'legado', jsonb_build_object('connected', false));
  end if;
  -- Forma final estable. Ningún producto hermano escribe conexiones todavía (Portal CPA / Decretos / Legado).
  return jsonb_build_object(
    'cpa',      jsonb_build_object('connected', false),
    'decretos', jsonb_build_object('connected', false),
    'legado',   jsonb_build_object('connected', false)
  );
end $fn$;
revoke all on function public.get_forense_connections() from public, anon;
grant execute on function public.get_forense_connections() to authenticated;
