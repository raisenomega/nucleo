-- ============================================================================
-- G9-4 (backfill) · LIMPIAR PII/SECRETOS HISTÓRICOS DEL audit_log — FIX DE RAÍZ (solo-BD).
-- Idempotente (re-ejecutable; tras correr, 0 filas quedan con esas claves). El dueño aplica.
--
-- migr 125 blindó el trigger a futuro, pero ~409 filas previas ya tenían claves sensibles
-- (sobre todo pin_hash de profiles). Esto quita SOLO los valores sensibles de old_values/new_values,
-- preservando el resto del registro (quién/cuándo/qué tabla/qué otros campos cambiaron).
-- ============================================================================

update public.audit_log
set old_values = old_values - array['ssn','ssn_encrypted','pin_hash','pin','tax_id','bank_account',
      'routing_number','account_number','password','secret','token','owner_pin_hash'],
    new_values = new_values - array['ssn','ssn_encrypted','pin_hash','pin','tax_id','bank_account',
      'routing_number','account_number','password','secret','token','owner_pin_hash']
where (old_values ?| array['ssn','ssn_encrypted','pin_hash','pin','tax_id','bank_account',
        'routing_number','account_number','password','secret','token','owner_pin_hash'])
   or (new_values ?| array['ssn','ssn_encrypted','pin_hash','pin','tax_id','bank_account',
        'routing_number','account_number','password','secret','token','owner_pin_hash']);

-- VERIFICACIÓN (tras aplicar): debe dar 0
--   select count(*) from public.audit_log
--     where (old_values ?| array['ssn','pin_hash','tax_id','bank_account','owner_pin_hash'])
--        or (new_values ?| array['ssn','pin_hash','tax_id','bank_account','owner_pin_hash']);
