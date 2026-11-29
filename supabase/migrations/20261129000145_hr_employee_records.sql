-- LEY GLOBAL (owner 29-nov): cada agente mira dentro de SU departamento con data real y determinista.
-- Auditoría de los 21 → 2 ciegos: HR (no veía el expediente de empleo de su propio depto) y Aduanas
-- (sin herramienta interna; se cablea get_supply_chain_snapshot en el Edge, sin migración).
-- Esta migr cierra el de HR: get_employee_records() = vista HR de employee_details (RRHH SÍ es dueño de
-- comp/beneficios/PTO/clasificación), PII-CUIDADA: NUNCA SSN, fecha de nacimiento, condiciones médicas,
-- alergias, tipo de sangre, medicamentos, limitaciones físicas, dirección/contactos personales ni
-- contactos de emergencia. Sí: empleo, comp, beneficios, PTO y el ESTADO (no el detalle) de examen/droga.

begin;

create or replace function public.get_employee_records()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _t uuid := current_tenant();
begin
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
