-- FF-6a fix: FED-S-ELECTION (elección S-Corp vía Forma 2553) también la puede
-- hacer una corporación C, no solo llc/sole_prop. Se agrega 'c_corp' a entity_types
-- para que el match determinista la muestre a una corporación. Fila global (tenant_id null).
update public.deductions_catalog
set eligibility_criteria = jsonb_set(
  eligibility_criteria,
  '{entity_types}',
  (eligibility_criteria->'entity_types') || '["c_corp"]'::jsonb
)
where code = 'FED-S-ELECTION'
  and tenant_id is null
  and not ((eligibility_criteria->'entity_types') ? 'c_corp');
