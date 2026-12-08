-- /company-values · acceso por SESIÓN. El CEO otorga por empleado/rol qué sesiones (chips) ve cada quien,
-- vía los módulos cv_destino/cv_pilares/cv_equipo/cv_proceso/cv_dominio (can_access_module ya los resuelve:
-- override del empleado → ceo/coo true → oper/servicio false). Refuerzo END-TO-END en BD (no solo UI):
--   · get_my_strategic_plan: devuelve SOLO las sesiones que el usuario puede ver.
--   · save_my_strategic_plan: SOLO el CEO (o superadmin) puede escribir el plan.
-- No se tocan las ramas de rol de can_access_module (no hace falta). Aislamiento de tenant intacto.

-- Lectura filtrada por sesión: cada clave del plan se incluye solo si can_access_module('cv_<sesión>','view').
create or replace function public.get_my_strategic_plan()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _data jsonb; _out jsonb := '{}'::jsonb;
begin
  select coalesce(data, '{}'::jsonb) into _data
    from public.company_strategic_plan where tenant_id = public.current_tenant();
  _data := coalesce(_data, '{}'::jsonb);
  if public.can_access_module('cv_destino','view') and _data ? 'destino' then _out := _out || jsonb_build_object('destino', _data->'destino'); end if;
  if public.can_access_module('cv_pilares','view') and _data ? 'pilares' then _out := _out || jsonb_build_object('pilares', _data->'pilares'); end if;
  if public.can_access_module('cv_equipo','view')  and _data ? 'equipo'  then _out := _out || jsonb_build_object('equipo',  _data->'equipo');  end if;
  if public.can_access_module('cv_proceso','view') and _data ? 'proceso' then _out := _out || jsonb_build_object('proceso', _data->'proceso'); end if;
  if public.can_access_module('cv_dominio','view') and _data ? 'dominio' then _out := _out || jsonb_build_object('dominio', _data->'dominio'); end if;
  return _out;
end $function$;

-- Escritura SOLO CEO/superadmin (el CEO es el único que llena el plan). El resto → excepción (fail-safe).
create or replace function public.save_my_strategic_plan(p_data jsonb)
 returns void language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := public.current_tenant();
  _role text := current_setting('request.jwt.claims', true)::jsonb->>'user_role';
begin
  if _t is null then return; end if;
  if _role is null or _role not in ('ceo','superadmin') then
    raise exception 'solo el CEO puede editar el plan estrategico';
  end if;
  insert into public.company_strategic_plan (tenant_id, data, updated_at, updated_by)
  values (_t, coalesce(p_data, '{}'::jsonb), now(), auth.uid())
  on conflict (tenant_id) do update
    set data = excluded.data, updated_at = now(), updated_by = auth.uid();
end $function$;

grant execute on function public.get_my_strategic_plan() to authenticated;
grant execute on function public.save_my_strategic_plan(jsonb) to authenticated;
