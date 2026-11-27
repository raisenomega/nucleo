-- DEMO-SEED S7b · RRHH sub-páginas sobre los 14 empleados (profiles @wudy.demo):
-- asistencia, licencias (tipos/balances/solicitudes), evaluaciones (ciclos/criterios/scores),
-- capacitación (cursos/matrículas), onboarding (plantilla/checklists/tareas), certificaciones.
-- Todo cuelga de profiles.id (los employee_id son FK a profiles). Corre en FASE 2b (replica): display/log.
-- Estas tablas NO están en _keep → se borran y re-crean (inserts limpios). Solo tenant demo.

-- ── ASISTENCIA (últimos 90 días, L-V, completada) ───────────────────────────
create or replace function public._demo_hr_attendance(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.employee_attendance (tenant_id, employee_id, work_date, clock_in, clock_out,
    status, clock_in_method, clock_out_method, created_at)
  select _tenant, p.id, d::date,
    (d::date + time '07:00' + (floor(random()*25)||' minutes')::interval),
    (d::date + time '16:00' + (floor(random()*70)||' minutes')::interval),
    'completed', 'app', 'app', d::date
  from (select id from public.profiles where tenant_id=_tenant and email like '%@wudy.demo') p
  cross join generate_series(current_date - 90, current_date - 1, interval '1 day') g(d)
  where extract(dow from d) between 1 and 5;
end $fn$;
revoke execute on function public._demo_hr_attendance(uuid,uuid) from public, anon, authenticated;

-- ── LICENCIAS (tipos + balances + solicitudes) ──────────────────────────────
create or replace function public._demo_hr_leaves(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.leave_types (tenant_id, name, code, is_paid, is_active, is_system)
  values (_tenant,'Vacaciones','VAC',true,true,false),(_tenant,'Enfermedad','ENF',true,true,false),
    (_tenant,'Personal','PER',true,true,false),(_tenant,'Maternidad/Paternidad','MAT',true,true,false),
    (_tenant,'Sin Sueldo','SIN',false,true,false);

  insert into public.leave_balances (tenant_id, employee_id, leave_type_id, year, accrued, used, pending)
  select _tenant, p.id, lt.id, 2026,
    case lt.code when 'VAC' then 15 when 'ENF' then 12 when 'PER' then 5 else 0 end,
    round((random()* case lt.code when 'VAC' then 10 when 'ENF' then 5 else 2 end)::numeric,1), 0
  from (select id from public.profiles where tenant_id=_tenant and email like '%@wudy.demo') p
  cross join public.leave_types lt where lt.tenant_id=_tenant and lt.code in ('VAC','ENF','PER');

  insert into public.leave_requests (tenant_id, employee_id, leave_type_id, start_date, end_date,
    days_requested, status, reason, created_at)
  select _tenant, p.id, lt.id, sd, (sd + (dd-1)), dd,
    (array['approved','approved','approved','pending','rejected'])[(1+floor(random()*5))::int],
    (array['Vacaciones familiares','Cita médica','Asunto personal','Descanso','Viaje'])[(1+floor(random()*5))::int],
    sd::timestamptz
  from (select id from public.profiles where tenant_id=_tenant and email like '%@wudy.demo') p
  cross join generate_series(1,3) n
  cross join lateral (select (current_date - (floor(random()*300))::int) as sd, (1+floor(random()*4))::int as dd) r
  cross join lateral (select id from public.leave_types where tenant_id=_tenant and code in ('VAC','ENF','PER') order by random() limit 1) lt;
end $fn$;
revoke execute on function public._demo_hr_leaves(uuid,uuid) from public, anon, authenticated;

-- ── EVALUACIONES (criterios + ciclos + evaluaciones + scores) ───────────────
create or replace function public._demo_hr_evals(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _cycle uuid;
begin
  insert into public.evaluation_criteria (tenant_id, label, weight, sort, active)
  values (_tenant,'Puntualidad y asistencia',0.2,1,true),(_tenant,'Calidad del trabajo',0.25,2,true),
    (_tenant,'Trabajo en equipo',0.2,3,true),(_tenant,'Productividad',0.2,4,true),
    (_tenant,'Actitud y compromiso',0.15,5,true);

  insert into public.evaluation_cycles (tenant_id, name, cycle_type, period_start, period_end,
    evaluation_start, evaluation_deadline, status, created_by)
  values (_tenant,'Evaluación Anual 2025','annual','2025-01-01','2025-12-31','2025-12-01','2025-12-20','closed',_actor)
  returning id into _cycle;

  insert into public.evaluations (tenant_id, employee_id, period, status, evaluator_id, created_by, eval_type, created_at)
  select _tenant, p.id, 'Evaluación Anual 2025', 'completed', _actor, _actor, 'top_down', '2025-12-15'::timestamptz
  from (select id from public.profiles where tenant_id=_tenant and email like '%@wudy.demo') p;

  insert into public.evaluation_scores (tenant_id, evaluation_id, criterion_id, score)
  select _tenant, ev.id, cr.id, (3 + floor(random()*3))::numeric
  from public.evaluations ev
  cross join public.evaluation_criteria cr
  where ev.tenant_id=_tenant and cr.tenant_id=_tenant;
end $fn$;
revoke execute on function public._demo_hr_evals(uuid,uuid) from public, anon, authenticated;

-- ── CAPACITACIÓN (cursos + matrículas) ──────────────────────────────────────
create or replace function public._demo_hr_training(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.training_courses (tenant_id, title, required, active)
  values (_tenant,'Seguridad en el almacén',true,true),(_tenant,'Manejo defensivo de flota',true,true),
    (_tenant,'Servicio al cliente',false,true),(_tenant,'Operación de montacargas',true,true),
    (_tenant,'Primeros auxilios',false,true);

  insert into public.training_enrollments (tenant_id, employee_id, course_id, status, assigned_by)
  select _tenant, p.id, c.id,
    (array['completed','completed','in_progress','not_started'])[(1+floor(random()*4))::int], _actor
  from (select id from public.profiles where tenant_id=_tenant and email like '%@wudy.demo') p
  cross join lateral (select id from public.training_courses where tenant_id=_tenant order by random() limit 3) c;
end $fn$;
revoke execute on function public._demo_hr_training(uuid,uuid) from public, anon, authenticated;

-- ── ONBOARDING (plantilla + checklists + tareas) ────────────────────────────
create or replace function public._demo_hr_onboarding(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.onboarding_templates (tenant_id, name, tasks)
  values (_tenant,'Onboarding estándar Wudy','[]'::jsonb);

  insert into public.onboarding_checklists (tenant_id, employee_id, status)
  select _tenant, ed.profile_id,
    case when ed.hire_date >= '2026-01-01' then 'in_progress' else 'completed' end
  from public.employee_details ed where ed.tenant_id=_tenant;

  insert into public.onboarding_tasks (checklist_id, tenant_id, title, category, assigned_to, task_order, status)
  select ck.id, _tenant, t.title, t.cat, t.who, t.ord,
    case when ck.status='completed' then 'completed'
         when t.ord <= 2 then 'completed' else 'pending' end
  from public.onboarding_checklists ck
  cross join (values
    ('Firmar contrato y documentos','legal','admin',1),
    ('Entregar documentos de identidad','documents','employee',2),
    ('Crear cuenta y accesos','it','admin',3),
    ('Entrega de uniforme y equipo','equipment','admin',4),
    ('Capacitación de seguridad','training','mentor',5),
    ('Presentación con el equipo','introduction','mentor',6)
  ) t(title,cat,who,ord)
  where ck.tenant_id=_tenant;
end $fn$;
revoke execute on function public._demo_hr_onboarding(uuid,uuid) from public, anon, authenticated;

-- ── CERTIFICACIONES (por rol) ───────────────────────────────────────────────
create or replace function public._demo_hr_certs(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
begin
  insert into public.employee_certifications (tenant_id, profile_id, certification_name, source)
  select _tenant, ed.profile_id,
    case ed.department
      when 'Distribución' then 'Licencia de Conducir Comercial (CDL)'
      when 'Almacén' then 'Certificación de Operación de Montacargas'
      when 'Mantenimiento' then 'Certificación de Mecánica Automotriz'
      else 'Certificado de Servicio al Cliente' end,
    'manual'
  from public.employee_details ed where ed.tenant_id=_tenant;
end $fn$;
revoke execute on function public._demo_hr_certs(uuid,uuid) from public, anon, authenticated;

-- ── ORQUESTADOR: añade las 6 sub-áreas de RRHH a FASE 2b (tras el roster) ────
create or replace function public._seed_demo_rich(_tenant uuid)
 returns text language plpgsql security definer set search_path to 'public'
as $fn$
declare _is_demo boolean; _actor uuid;
begin
  select is_demo_tenant into _is_demo from public.tenants where id=_tenant;
  if not coalesce(_is_demo,false) then raise exception 'SEGURIDAD: _seed_demo_rich solo opera sobre un tenant demo (is_demo_tenant=true)'; end if;
  set local statement_timeout = 0;
  set local session_replication_role = 'replica';
  perform public._demo_wipe(_tenant);
  perform public._demo_foundation(_tenant);
  perform public._demo_masters(_tenant);
  set local session_replication_role = 'origin';
  select id into _actor from public.profiles
    where tenant_id=_tenant and coalesce(email,'') not like '%@wudy.demo' order by created_at limit 1;
  if _actor is null then select id into _actor from public.profiles where tenant_id=_tenant order by created_at limit 1; end if;
  if _actor is null then raise exception 'El tenant demo no tiene profiles (actor para created_by)'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',_actor::text,'tenant_id',_tenant::text,'role','superadmin','user_role','superadmin')::text, true);
  perform public._demo_sales(_tenant, _actor);
  perform public._demo_cogs(_tenant, _actor);
  perform public._demo_expenses(_tenant, _actor);
  perform public._demo_payroll(_tenant, _actor);
  perform public._demo_leads(_tenant, _actor);
  perform public._demo_marketing(_tenant, _actor);
  perform public._demo_quotes(_tenant, _actor);
  set local session_replication_role = 'replica';
  perform public._demo_hr_roster(_tenant, _actor);
  perform public._demo_hr_attendance(_tenant, _actor);
  perform public._demo_hr_leaves(_tenant, _actor);
  perform public._demo_hr_evals(_tenant, _actor);
  perform public._demo_hr_training(_tenant, _actor);
  perform public._demo_hr_onboarding(_tenant, _actor);
  perform public._demo_hr_certs(_tenant, _actor);
  perform public._demo_routes(_tenant, _actor);
  perform public._demo_sales_orders(_tenant, _actor);
  perform public._demo_delivery_notes(_tenant, _actor);
  perform public._demo_inventory_movements(_tenant, _actor);
  perform public._demo_appointments(_tenant, _actor);
  perform public._demo_income(_tenant, _actor);
  set local session_replication_role = 'origin';
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0-S7b · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
