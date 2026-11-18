-- Carril B del editor de precios: hace que _sync_field_pricing reconstruya los tiers de la regla
-- (matrix_1d/tiered_qty) DESDE las opciones del campo, en vez de solo actualizar los tiers que ya existían.
-- Motivo: antes, una opción NUEVA (p.ej. una frecuencia 'Nm' mensual que el dueño agregue) no obtenía su
-- tier → _public_price_order no la encontraba → la cobraba en $0. Ahora: opción nueva con precio → tier nuevo;
-- opción eliminada → tier fuera; precio editado → tier actualizado. Idempotente sobre el estado actual (las
-- opciones ya reflejan los tiers), así que aplicar esto NO cambia ningún precio vigente.
-- Se preservan: el branch de add-ons (flat/per_service), el resto del config de la regla (field/field_name),
-- el unit_price en matrix_1d, y la reconstrucción de price_display en NEW.options. Defensivo: si no quedara
-- ninguna opción con precio, conserva los tiers previos (coalesce) para nunca vaciar la regla.

create or replace function public._sync_field_pricing()
 returns trigger language plpgsql security definer set search_path to 'public' as $function$
declare _rule public.tenant_pricing_rules; _recurring boolean; _newtiers jsonb; _newopts jsonb;
        _addon_price numeric; _flat_id uuid; _svc uuid;
begin
  -- (1.5) Addon flat per_service: precio fijo por unidad extra, aislado por servicio. (SIN CAMBIOS)
  _addon_price := nullif(NEW.validation_rules->>'unit_price', '')::numeric;
  if _addon_price is not null then
    _svc := (select s.id from public.tenant_landing_services s where s.form_id = NEW.form_id and s.tenant_id = NEW.tenant_id limit 1);
    select id into _flat_id from public.tenant_pricing_rules
     where tenant_id = NEW.tenant_id and rule_type = 'flat' and config->>'kind' = 'addons' and is_active limit 1;
    if _flat_id is not null and _svc is not null then
      update public.tenant_pricing_rules pr set config = pr.config || jsonb_build_object('per_service',
        coalesce(pr.config->'per_service','{}'::jsonb) || jsonb_build_object(_svc::text,
          coalesce(pr.config->'per_service'->_svc::text,'{}'::jsonb) || jsonb_build_object(NEW.field_key, _addon_price))),
        updated_at = now() where pr.id = _flat_id;
    end if;
  end if;
  -- (1.0) matrix_1d / tiered_qty por opción. Para campos addon _field_pricing_rule devuelve null → no-op.
  _rule := public._field_pricing_rule(NEW.tenant_id, NEW.form_id, NEW.field_key);
  if _rule.id is null then return NEW; end if;
  _recurring := _rule.rule_type = 'matrix_1d';
  -- Tiers = las OPCIONES con precio (antes se iteraba sobre los tiers existentes → no admitía opciones nuevas).
  select jsonb_agg(
    jsonb_build_object('value', o->>'value', 'price', coalesce((o->>'price')::numeric, 0))
      || case when _recurring then jsonb_build_object('unit_price',
           coalesce((o->>'unit_price')::numeric, (o->>'price')::numeric, 0)) else '{}'::jsonb end
    order by ord)
  into _newtiers
  from jsonb_array_elements(NEW.options) with ordinality as x(o, ord)
  where (o->>'price') is not null;
  update public.tenant_pricing_rules
    set config = config || jsonb_build_object('tiers', coalesce(_newtiers, _rule.config->'tiers')), updated_at = now()
  where id = _rule.id;
  -- price_display de cada opción desde el tier resultante. (SIN CAMBIOS de semántica)
  select jsonb_agg(
    case when t.tier is null then o else o || jsonb_build_object('price_display', public._fmt_price((t.tier->>'price')::numeric)) end)
  into _newopts
  from jsonb_array_elements(NEW.options) o
  left join lateral (select tier from jsonb_array_elements(coalesce(_newtiers, _rule.config->'tiers')) tier where tier->>'value' = o->>'value' limit 1) t on true;
  NEW.options := coalesce(_newopts, NEW.options);
  return NEW;
end $function$;
