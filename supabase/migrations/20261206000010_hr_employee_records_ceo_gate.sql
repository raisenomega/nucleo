-- HR-1 (auditoría E2E 2026-12-06): get_employee_records() era SECURITY DEFINER + grant to authenticated
-- SIN gate de rol → cualquier empleado autenticado del tenant podía leerla por PostgREST y ver
-- gross_salary / hourly_rate / bonus / beneficios / PTO de TODOS sus compañeros (fuga de confidencialidad
-- de compensación). El cuerpo ya scopeaba por current_tenant(), pero NO por rol.
-- Fix: gate is_ceo_or_above() (superadmin/ceo) al inicio, igual que el resto de funciones de comp/financieras
-- (gl_closing_manual, gps_fleet, inventory_lots, connector_hardening_audit) y el precedente HR G4-3
-- (get_360_rollup gatea is_ceo_or_above() or own). El tool ejecuta con el JWT del usuario (agent-chat
-- crea el cliente con ANON + Authorization del usuario), así que el gate resuelve contra el rol real.
-- La función y sus grants quedan idénticos; solo se añade el guard.

begin;

create or replace function public.get_employee_records()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _t uuid := current_tenant();
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode = '42501'; end if;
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
