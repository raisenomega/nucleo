-- ============================================================================
-- G4 · POLICIES RLS SIN ROL EN TABLAS/BUCKETS SENSIBLES (FORTRESS) — FIX DE RAÍZ (solo-BD).
-- Idempotente. El dueño aplica. Verificado objeto-vivo (read-only, 2026-11-28).
--
--   G4-1 (C6): bucket employee-docs tenant-scoped SIN rol → cualquier empleado leía/borraba
--              I-9/SSN/médicos del tenant. Ruta real = {tenant}/{employee_uid}/... (onboarding
--              sube con employee_id=auth.uid()) → scope por-dueño-de-carpeta + CEO ve todo.
--   G4-2 (C5): payroll_deduction_rules policy = tenant_id=current_tenant() SIN rol → gate de módulo.
--   G4-7 (M38): bucket applicant-docs lectura/borrado tenant-scoped SIN rol → solo staff (CEO);
--              el alta ANÓNIMA del postulante (applicant_docs_anon_insert) se mantiene.
--
-- No tocados (triados): G4-3 get_360_rollup YA gated (where is_ceo_or_above() or p_employee_id=auth.uid());
--   G4-6 particiones de tenant_landing_analytics con RLS ON sin policy = deny directo + padre CEO-gated;
--   G4-4/5 form_fields_public/payment_methods_public = modelo estándar de landing pública (datos no-secretos:
--   labels/ath_number/instructions; el secreto Stripe vive en vault vía config_vault_key).
-- ============================================================================

-- ── G4-1 · employee-docs: CEO ve todo; el empleado solo su propia carpeta {tenant}/{uid}/ ────────
drop policy if exists employee_docs_tenant on storage.objects;
create policy employee_docs_tenant on storage.objects for all
  using (bucket_id = 'employee-docs'
         and (storage.foldername(name))[1] = current_tenant()::text
         and (public.is_ceo_or_above() or (storage.foldername(name))[2] = auth.uid()::text))
  with check (bucket_id = 'employee-docs'
         and (storage.foldername(name))[1] = current_tenant()::text
         and (public.is_ceo_or_above() or (storage.foldername(name))[2] = auth.uid()::text));

-- ── G4-7 · applicant-docs: lectura/borrado solo staff (CEO). Alta anónima del postulante intacta. ─
drop policy if exists applicant_docs_select on storage.objects;
create policy applicant_docs_select on storage.objects for select
  using (bucket_id = 'applicant-docs'
         and (storage.foldername(name))[1] = current_tenant()::text
         and public.is_ceo_or_above());
drop policy if exists applicant_docs_delete on storage.objects;
create policy applicant_docs_delete on storage.objects for delete
  using (bucket_id = 'applicant-docs'
         and (storage.foldername(name))[1] = current_tenant()::text
         and public.is_ceo_or_above());

-- ── G4-2 · payroll_deduction_rules: gate de módulo (lectura payroll/view|edit, escritura payroll/edit) ─
drop policy if exists payroll_deduction_rules_all on public.payroll_deduction_rules;
create policy payroll_deduction_rules_read on public.payroll_deduction_rules for select
  using (tenant_id = current_tenant()
         and (public.can_access_module('payroll','view') or public.can_access_module('payroll','edit')));
create policy payroll_deduction_rules_write on public.payroll_deduction_rules for all
  using (tenant_id = current_tenant() and public.can_access_module('payroll','edit'))
  with check (tenant_id = current_tenant() and public.can_access_module('payroll','edit'));

-- VERIFICACIÓN (tras aplicar):
--   -- (a) policies nuevas presentes:
--   select polname from pg_policy where polname in
--     ('employee_docs_tenant','applicant_docs_select','applicant_docs_delete',
--      'payroll_deduction_rules_read','payroll_deduction_rules_write');  -- 5 filas
--   -- (b) empleado no-CEO: solo ve su carpeta en employee-docs; reglas de nómina requieren payroll/*
--   -- (c) onboarding (empleado sube {tenant}/{su uid}/...) y admin (CEO) siguen funcionando
