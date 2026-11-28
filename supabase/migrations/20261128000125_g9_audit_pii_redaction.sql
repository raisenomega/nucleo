-- ============================================================================
-- G9-4 · REDACCIÓN DE PII/SECRETOS EN audit_log (FORTRESS) — FIX DE RAÍZ (solo-BD). Idempotente.
--
-- Defecto (verificado objeto-vivo, read-only, 2026-11-28): _audit_trigger copia la FILA COMPLETA
--   (to_jsonb(old)/to_jsonb(new)) a audit_log.old_values/new_values. En profiles eso incluye
--   `pin_hash` (bcrypt) en cada update; y si se poblaran ssn/tax_id/bank_account, también.
--
-- RAÍZ: quitar un set de claves sensibles del jsonb antes de loguear (operador jsonb - text[]).
--   Genérico: borrar una clave inexistente es no-op → seguro para todas las tablas. Cuerpo byte-
--   idéntico al objeto-vivo salvo la redacción.
--
-- Nota G9-1/2/3 (NO requieren fix hoy): SSN vive cifrado en employee_ssn.ssn_encrypted (la columna
--   legacy employee_details.ssn está vacía); payroll_workers.tax_id/bank_account están vacíos y la
--   tabla ya está full role-gated (can_access_module('payroll',*)). El cifrado-en-reposo de esos
--   campos queda como iniciativa futura (sin datos que proteger aún). G9-5..10 = privacidad/GDPR (app).
-- ============================================================================

create or replace function public._audit_trigger()
 returns trigger language plpgsql security definer
 set search_path to 'public'
as $function$
declare _risk text; _tenant uuid; _eid uuid;
  _redact text[] := array['ssn','ssn_encrypted','pin_hash','pin','tax_id','bank_account',
    'routing_number','account_number','password','secret','token','owner_pin_hash'];
begin
  _risk := case tg_table_name
    when 'profiles' then 'critical' when 'employee_details' then 'critical' when 'employee_ssn' then 'critical' when 'tenants' then 'critical' when 'user_roles' then 'critical'
    when 'payroll' then 'high' when 'invoices' then 'high' when 'payroll_deduction_rules' then 'high' when 'journal_entries' then 'high' when 'vendor_bills' then 'high' when 'month_closures' then 'high'
    else 'medium' end;
  _tenant := coalesce((to_jsonb(new)->>'tenant_id')::uuid, (to_jsonb(old)->>'tenant_id')::uuid);
  _eid := coalesce((to_jsonb(new)->>'id')::uuid, (to_jsonb(old)->>'id')::uuid);
  insert into public.audit_log(tenant_id, user_id, action, entity_type, entity_id, old_values, new_values, risk_level)
    values (_tenant, auth.uid(), lower(tg_op), tg_table_name, _eid,
      case when tg_op <> 'INSERT' then to_jsonb(old) - _redact end,
      case when tg_op <> 'DELETE' then to_jsonb(new) - _redact end, _risk);
  return null;
end $function$;

-- VERIFICACIÓN (tras aplicar):
--   -- update a profiles (p.ej. set_my_pin) → audit_log.new_values NO debe traer 'pin_hash'
--   select new_values ? 'pin_hash' as leaks_pin from public.audit_log
--     where entity_type='profiles' order by created_at desc limit 1;   -- esperado: false (o null)
