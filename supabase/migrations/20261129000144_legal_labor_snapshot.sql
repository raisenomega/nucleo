-- DESTAPAR Legal/Compliance PR: hoy decía "no tengo acceso a tus expedientes" y volaba a ciegas sobre
-- cumplimiento laboral. Le damos lectura DETERMINISTA y PII-SAFE de lo que necesita para Ley 80 / FLSA /
-- probatorio / clasificación, SIN exponer PII sensible (NUNCA ssn, fecha de nacimiento, datos médicos,
-- salario, dirección, contactos personales — solo campos administrativos de empleo).
-- `pre_reform` = contratado antes del 26-ene-2017 → decide qué fórmula de mesada aplica (Ley 80 vs Ley 4-2017).

begin;

create or replace function public.get_labor_compliance_snapshot()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _t uuid := current_tenant();
begin
  return jsonb_build_object(
    'reform_cutoff', '2017-01-26',
    'roster_count', (select count(*) from public.profiles where tenant_id = _t),
    'details_on_file', (select count(*) from public.employee_details where tenant_id = _t),
    'employees', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', p.full_name,
        'position', coalesce(nullif(ed.department, ''), p.position),
        'hire_date', ed.hire_date,
        'pre_reform', case when ed.hire_date is not null then ed.hire_date < date '2017-01-26' end,
        'termination_date', ed.termination_date,
        'active', (ed.termination_date is null and coalesce(p.status, '') <> 'inactive'),
        'contract_type', ed.contract_type,
        'flsa_classification', ed.flsa_classification,
        'probation_end_date', ed.probation_end_date,
        'bonus_applies', ed.bonus_applies,
        'has_detail_record', (ed.id is not null)
      ) order by p.full_name), '[]'::jsonb)
      from public.profiles p
      left join public.employee_details ed on ed.profile_id = p.id and ed.tenant_id = _t
      where p.tenant_id = _t and p.full_name is not null
    )
  );
end;
$$;
revoke all on function public.get_labor_compliance_snapshot() from public, anon;
grant execute on function public.get_labor_compliance_snapshot() to authenticated;

commit;
