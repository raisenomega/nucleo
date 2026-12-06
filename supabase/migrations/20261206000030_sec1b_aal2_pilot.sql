-- SEC-1b (auditoría E2E 2026-12-06): enforcement de AAL2 (MFA) SERVER-SIDE, piloto en RPCs sensibles.
-- Contexto: SEC-1 (PR #554) puso el MfaGate del cliente en fail-closed, pero un cliente malicioso puede
-- llamar los RPCs directo por PostgREST con un token AAL1 y saltarse el gate. Este helper cierra esa vía
-- a nivel BD. NO afecta a usuarios sin MFA: has_aal2() devuelve true si el usuario NO tiene factor
-- verificado (así nadie queda bloqueado por activar el enforcement). Solo muerde a quien SÍ tiene MFA
-- pero mandó un token AAL1 — exactamente el bypass que queremos cerrar (fail-safe por defecto).
-- Piloto: se aplica a get_employee_records() (datos de compensación, la joya). Próximos candidatos a extender
-- una vez validado en vivo: lectores de Vault/credenciales (connector_oauth_tokens, connector_platform_app_creds)
-- y exports financieros. El dueño aplica este SQL; verificar luego con pg_proc.

begin;

-- Helper reutilizable: ¿la sesión cumple AAL2, o el usuario no tiene MFA activado?
create or replace function public.has_aal2()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((auth.jwt() ->> 'aal') = 'aal2', false)
      or not exists (
        select 1 from auth.mfa_factors f
        where f.user_id = auth.uid() and f.status = 'verified'
      );
$$;
revoke all on function public.has_aal2() from public, anon;
grant execute on function public.has_aal2() to authenticated;

-- Piloto: añade el guard AAL2 a get_employee_records(), tras el gate de rol (HR-1). Cuerpo idéntico salvo el guard.
create or replace function public.get_employee_records()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _t uuid := current_tenant();
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode = '42501'; end if;
  if not public.has_aal2() then raise exception 'MFA requerida (AAL2)' using errcode = '42501'; end if;
  return jsonb_build_object(
    'roster_count', (select count(*) from public.profiles where tenant_id = _t),
    'details_on_file', (select count(*) from public.employee_details where tenant_id = _t),
    'employees', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', p.full_name,
        'position', coalesce(nullif(ed.department, ''), p.position),
        'employee_number', ed.employee_number,
        'hire_date', ed.hire_date,
        'termination_date', ed.termination_date,
        'active', (ed.termination_date is null and coalesce(p.status, '') <> 'inactive'),
        'contract_type', ed.contract_type,
        'flsa_classification', ed.flsa_classification,
        'probation_end_date', ed.probation_end_date,
        'pay_frequency', ed.pay_frequency,
        'salary_type', ed.salary_type,
        'gross_salary', ed.gross_salary,
        'hourly_rate', ed.hourly_rate,
        'vacation', jsonb_build_object('rate', ed.vacation_rate, 'used', ed.vacation_used, 'max', ed.vacation_max),
        'sick', jsonb_build_object('rate', ed.sick_rate, 'used', ed.sick_used, 'max', ed.sick_max),
        'bonus', jsonb_build_object('applies', ed.bonus_applies, 'pct', ed.bonus_pct, 'paid', ed.bonus_paid),
        'benefits', jsonb_build_object('medical_plan', ed.medical_plan, 'retirement_plan', ed.retirement_plan,
          'life_insurance', ed.life_insurance, 'company_vehicle', ed.company_vehicle, 'uses_uniform', ed.uses_uniform),
        'medical_exam_status', ed.medical_exam_status,
        'medical_exam_next', ed.medical_exam_next,
        'drug_test_status', ed.drug_test_status,
        'has_detail_record', (ed.id is not null)
      ) order by p.full_name), '[]'::jsonb)
      from public.profiles p
      left join public.employee_details ed on ed.profile_id = p.id and ed.tenant_id = _t
      where p.tenant_id = _t and p.full_name is not null
    )
  );
end;
$$;
revoke all on function public.get_employee_records() from public, anon;
grant execute on function public.get_employee_records() to authenticated;

commit;
