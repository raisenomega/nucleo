-- =====================================================================
-- R2 + R7 · validate_order_form_data (RPC DEFINER del submit público)
-- R2: ignoraba conditional_on → un campo REQUERIDO pero oculto (su control
--     no tiene el valor gatillo) bloqueaba el submit para siempre.
-- R7: un checkbox REQUERIDO en false pasaba (btrim('false') <> '').
-- Fix: exigir un campo solo si es VISIBLE (misma regla que el front:
--   conditional_on null, o _data[control] == conditional_on.value), y para
--   kind='checkbox' requerido exigir que el valor sea 'true' (aceptado).
-- CREATE OR REPLACE preserva los grants existentes (no reintroduce PUBLIC).
-- =====================================================================
CREATE OR REPLACE FUNCTION public.validate_order_form_data(_form_id uuid, _data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare _errors jsonb := '[]'::jsonb; _f record; _val text; _cond jsonb; _visible boolean;
begin
  for _f in select field_key, required, kind, conditional_on from public.tenant_order_form_fields where form_id = _form_id loop
    _cond := _f.conditional_on;
    -- Visibilidad: un campo condicional solo se exige si su control tiene el valor gatillo (igual que el front).
    _visible := _cond is null
      or coalesce(_data->>(_cond->>'field'), '') = coalesce(_cond->>'value', '');
    if _f.required and _visible then
      _val := coalesce(btrim(_data->>_f.field_key), '');
      if _f.kind = 'checkbox' then
        -- checkbox requerido = debe estar aceptado (true), no solo no-vacío.
        if _val <> 'true' then
          _errors := _errors || jsonb_build_object('field', _f.field_key, 'error', 'required');
        end if;
      elsif _val = '' then
        _errors := _errors || jsonb_build_object('field', _f.field_key, 'error', 'required');
      end if;
    end if;
  end loop;
  return jsonb_build_object('valid', jsonb_array_length(_errors) = 0, 'errors', _errors);
end $function$;

-- =====================================================================
-- COMPROBACIÓN A (corré DESPUÉS, por separado; esperado: ambas true)
-- =====================================================================
-- select
--   position('conditional_on' in pg_get_functiondef(p.oid)) > 0 as honra_conditional,
--   position('checkbox'       in pg_get_functiondef(p.oid)) > 0 as valida_checkbox
-- from pg_proc p join pg_namespace n on n.oid = p.pronamespace
-- where n.nspname = 'public' and p.proname = 'validate_order_form_data';
