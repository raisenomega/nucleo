-- Cierra los 2 hallazgos pre-LIVE del catálogo Zafacones (decisión del dueño: Modelo A).
--
-- HALLAZGO (a) — Hydro-Jet 250° estaba categorizado "Suscripción" pero su form NO tenía campo
-- `frequency` → `_public_create_order` lo marcaba order_type='one_time' (nunca recurrente). Fix: se le
-- añade `frequency` (1m/2m/3m, SIN precio: solo cadencia). Modelo A = el MONTO lo sigue poniendo la regla
-- matrix_1d de `containerSize` × `containerQty` (precio por tamaño intacto); la frecuencia SOLO fija el
-- intervalo de Stripe (migr 320: `^\d+m$` → interval=month × N). Verificado objeto-vivo que `_public_price_order`
-- cae en la rama de servicio por `applies_to_id=_iid` y NO en matrix_2d (no existe) ni tiered_qty (no aplica),
-- así que la presencia de `frequency` NO cambia el precio ni lo pone en $0. Las reglas son form-scoped
-- (`_field_pricing_rule` exige applies_to_id = servicio del form) → NO hay regla `frequency` para Hydro-Jet →
-- el trigger `_sync_field_pricing` hace no-op sobre el campo nuevo (cero tier, cero riesgo $0, cero choque con
-- las otras membresías). Se ELIMINA el `planType` vestigial (default 'once' + 4 planes DISABLED; no lo lee
-- ningún cobro) para no mostrar "Servicio único" y "Cada 1 mes" a la vez — queda como las otras 2 membresías.
--
-- HALLAZGO (b) — precios "desde $X" vs mínimo real del form: el dueño ya cuadró los grandes; quedaban dos:
--   Hydro-Jet "desde $150" → piso real (2yd) = $105;  Evaluación "desde $79.95" → mínimo real = $80.
-- Se alinea `tenant_landing_services.price` (el "desde") con el mínimo real de cada uno.
--
-- Específico del tenant Zafacones (61205cb9-…); mismo patrón que las migraciones seed_zafacones_order_config.
-- Idempotente: el INSERT va con NOT EXISTS; DELETE y UPDATE son repetibles.

-- (a.1) Campo frequency en Hydro-Jet (cadencia, SIN precio). order_index 110 = antes de containerSize (120).
insert into public.tenant_order_form_fields
  (id, tenant_id, form_id, order_index, kind, field_key, label_es, label_en, required, validation_rules, options, group_name)
select gen_random_uuid(), '61205cb9-1418-4bfa-a029-bbb44d4e4310', '44444444-0000-4000-a000-000000000001',
       110, 'select', 'frequency',
       '¿Cada cuánto deseas el servicio Hydro-Jet?', 'How often do you want Hydro-Jet service?',
       true, '{"default":"1m"}'::jsonb,
       jsonb_build_array(
         jsonb_build_object('value','1m','label_es','Cada 1 mes','label_en','Every 1 month'),
         jsonb_build_object('value','2m','label_es','Cada 2 meses','label_en','Every 2 months'),
         jsonb_build_object('value','3m','label_es','Cada 3 meses','label_en','Every 3 months')),
       'Opciones de Servicio'
where not exists (
  select 1 from public.tenant_order_form_fields
  where form_id='44444444-0000-4000-a000-000000000001' and field_key='frequency');

-- (a.2) Quitar el planType vestigial de Hydro-Jet (no cobra nada; evita contradicción con la frecuencia).
delete from public.tenant_order_form_fields
 where form_id='44444444-0000-4000-a000-000000000001' and field_key='planType';

-- (b) Alinear el "desde $X" con el mínimo real del form.
update public.tenant_landing_services set price=105, updated_at=now()
 where tenant_id='61205cb9-1418-4bfa-a029-bbb44d4e4310' and form_id='44444444-0000-4000-a000-000000000001';
update public.tenant_landing_services set price=80, updated_at=now()
 where tenant_id='61205cb9-1418-4bfa-a029-bbb44d4e4310' and form_id='33333333-0000-4000-a000-000000000002';
