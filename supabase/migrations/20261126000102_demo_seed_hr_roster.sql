-- DEMO-SEED S7a · RRHH roster con login real (cierra D1). Crea los MISMOS 14 de la nómina como
-- empleados reales: auth.users (@wudy.demo, password demo) → profiles → user_roles → employee_details.
-- CRÍTICO: corre en replica (FASE 2b) → el trigger on_auth_user_created/handle_new_user NO dispara
-- (si no, crearía profiles/tenants por su cuenta). profiles/user_roles persisten en _keep; se resuelve
-- SIEMPRE el id real por email (idempotente). employee_details se re-crea cada seed. Solo tenant demo.
-- Password demo compartido: WudyDemo2024!  (login real, acotado a @wudy.demo).

create or replace function public._demo_hr_roster(_tenant uuid, _actor uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _pw text;
begin
  _pw := extensions.crypt('WudyDemo2024!', extensions.gen_salt('bf'));

  create temp table _emp on commit drop as
  select gen_random_uuid() as uid, row_number() over () as rn, w.*,
    make_date(2024+(hire/12),(hire%12)+1,1) as hire_date
  from (values
    ('Luis Ramos Díaz','Chofer','Distribución',2100,0,'luis.ramos@wudy.demo','operaciones','male'),
    ('Carlos Vega Torres','Chofer','Distribución',2100,0,'carlos.vega@wudy.demo','operaciones','male'),
    ('José Rivera Colón','Chofer','Distribución',2000,6,'jose.rivera@wudy.demo','operaciones','male'),
    ('Pedro Santiago Ortiz','Chofer','Distribución',2000,18,'pedro.santiago@wudy.demo','operaciones','male'),
    ('Miguel Figueroa','Almacenista','Almacén',1900,0,'miguel.figueroa@wudy.demo','operaciones','male'),
    ('Ana Morales','Almacenista','Almacén',1850,3,'ana.morales@wudy.demo','operaciones','female'),
    ('Héctor Cruz','Almacenista','Almacén',1900,20,'hector.cruz@wudy.demo','operaciones','male'),
    ('María Torres','Vendedora','Ventas',2600,0,'maria.torres@wudy.demo','servicio','female'),
    ('Roberto Díaz','Vendedor','Ventas',2500,10,'roberto.diaz@wudy.demo','servicio','male'),
    ('Luz Pérez','Vendedora','Ventas',2400,24,'luz.perez@wudy.demo','servicio','female'),
    ('Carmen Ortiz','Administración','Administración',2300,0,'carmen.ortiz@wudy.demo','operaciones','female'),
    ('Rosa Vega','Contabilidad','Administración',2200,14,'rosa.vega@wudy.demo','operaciones','female'),
    ('Juan Colón','Gerente de Operaciones','Gerencia',3500,0,'juan.colon@wudy.demo','coo','male'),
    ('Ángel Ramos','Mecánico','Mantenimiento',1950,8,'angel.ramos@wudy.demo','operaciones','male')
  ) as w(full_name, position, dept, gross, hire, email, app_role, gender);

  -- 1) auth.users (replica → sin trigger). Crea por email si no existe.
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  select e.uid, '00000000-0000-0000-0000-000000000000','authenticated','authenticated', e.email, _pw,
    e.hire_date, '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', e.full_name), e.hire_date, now()
  from _emp e
  where not exists (select 1 from auth.users u where lower(u.email)=lower(e.email));

  -- 2) profiles (persisten en _keep; id real resuelto por email)
  insert into public.profiles (id, tenant_id, email, full_name, position, phone, status,
    approved_at, approved_by, password_changed, created_at, updated_at)
  select u.id, _tenant, e.email, e.full_name, e.position,
    '787-'||lpad((200+floor(random()*700))::int::text,3,'0')||'-'||lpad(floor(random()*10000)::int::text,4,'0'),
    'approved', e.hire_date, _actor, true, e.hire_date, now()
  from _emp e join auth.users u on lower(u.email)=lower(e.email)
  on conflict (id) do update set tenant_id=excluded.tenant_id, full_name=excluded.full_name,
    position=excluded.position, status='approved';

  -- 3) user_roles (rol por empleado)
  insert into public.user_roles (tenant_id, user_id, role)
  select _tenant, u.id, e.app_role::public.app_role
  from _emp e join auth.users u on lower(u.email)=lower(e.email)
  on conflict (tenant_id, user_id, role) do nothing;

  -- 4) employee_details (expediente rico; se re-crea cada seed)
  insert into public.employee_details (profile_id, tenant_id, last_name, gender, marital_status,
    date_of_birth, department, hire_date, contract_type, flsa_classification, risk_classification,
    gross_salary, pay_frequency, salary_type, hourly_rate, employee_number, country, state_province, city,
    vacation_rate, vacation_used, vacation_max, sick_rate, sick_used, sick_max, uses_uniform,
    medical_plan, medical_provider, medical_coverage, medical_exam_status, drug_test_status, blood_type,
    emergency_name, emergency_relationship, emergency_phone, created_at, updated_at)
  select u.id, _tenant, split_part(e.full_name,' ',2), e.gender,
    (array['single','married','married','divorced'])[(1+floor(random()*4))::int],
    (make_date(1978,1,1) + (floor(random()*6000))::int), e.dept, e.hire_date, 'indefinite',
    case when e.dept in ('Gerencia','Administración') then 'exempt' else 'non_exempt' end,
    case when e.dept='Distribución' then 'high' when e.dept in ('Almacén','Mantenimiento') then 'medium' else 'low' end,
    e.gross, 'monthly', 'salary', round(e.gross/173.0,2), 'EMP-'||lpad(e.rn::text,3,'0'),
    'PR','Puerto Rico', (array['Bayamón','Caguas','Carolina','San Juan','Ponce'])[(1+floor(random()*5))::int],
    1.25, round((random()*6)::numeric,1), 15, 1.0, round((random()*4)::numeric,1), 12, true,
    true,'Triple-S Salud','family','approved','negative',
    (array['O+','A+','B+','O-','A-','AB+'])[(1+floor(random()*6))::int],
    'Contacto de Emergencia','Cónyuge',
    '787-'||lpad((200+floor(random()*700))::int::text,3,'0')||'-'||lpad(floor(random()*10000)::int::text,4,'0'),
    e.hire_date, now()
  from _emp e join auth.users u on lower(u.email)=lower(e.email)
  on conflict (tenant_id, profile_id) do update set department=excluded.department,
    gross_salary=excluded.gross_salary, hire_date=excluded.hire_date;
end $fn$;
revoke execute on function public._demo_hr_roster(uuid,uuid) from public, anon, authenticated;

-- ── ORQUESTADOR: actor robusto (nunca un empleado) + _demo_hr_roster en FASE 2b ─────────────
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
  -- actor = el DUEÑO (nunca un empleado demo @wudy.demo); fallback a cualquier profile
  select id into _actor from public.profiles
    where tenant_id=_tenant and coalesce(email,'') not like '%@wudy.demo' order by created_at limit 1;
  if _actor is null then select id into _actor from public.profiles where tenant_id=_tenant order by created_at limit 1; end if;
  if _actor is null then raise exception 'El tenant demo no tiene profiles (actor para created_by)'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub',_actor::text,'tenant_id',_tenant::text,'role','superadmin','user_role','superadmin')::text, true);
  -- FASE 2: transacciones con triggers ON (GL auto-postea)
  perform public._demo_sales(_tenant, _actor);
  perform public._demo_cogs(_tenant, _actor);
  perform public._demo_expenses(_tenant, _actor);
  perform public._demo_payroll(_tenant, _actor);
  perform public._demo_leads(_tenant, _actor);
  perform public._demo_marketing(_tenant, _actor);
  perform public._demo_quotes(_tenant, _actor);
  -- FASE 2b: RRHH roster + operaciones + ingresos (replica → sin trigger auth / sin tocar stock/GL)
  set local session_replication_role = 'replica';
  perform public._demo_hr_roster(_tenant, _actor);
  perform public._demo_routes(_tenant, _actor);
  perform public._demo_sales_orders(_tenant, _actor);
  perform public._demo_delivery_notes(_tenant, _actor);
  perform public._demo_inventory_movements(_tenant, _actor);
  perform public._demo_appointments(_tenant, _actor);
  perform public._demo_income(_tenant, _actor);
  set local session_replication_role = 'origin';
  update public.demo_config set seed_baseline_at = now(), last_reset_at = null where tenant_id=_tenant;
  return 'DEMO SEED OK (S0+S1+S2+S3+S3b+S4+S5+S7a · Wudy Solutions LLC) · '||_tenant::text;
end $fn$;
