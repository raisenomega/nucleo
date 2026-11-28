-- ============================================================================
-- G3 · AUTORIZACIÓN DEFINER / CROSS-TENANT (FORTRESS) + G1-8 nómina — FIX DE RAÍZ.
-- Solo-BD. Idempotente. El dueño aplica (write a prod bloqueado para Claude).
--
-- Verificado objeto-vivo en prod (read-only, 2026-11-28). Cada función es SECURITY
-- DEFINER con grant a authenticated y confía en un tenant/param del cliente o no
-- comprueba quién llama → IDOR cross-tenant.
--
-- Patrón de cierre:
--   · Si la función solo opera sobre el tenant del llamador → forzar current_tenant()
--     (ignorar el param). Verificado que los callers legítimos (app + internos) ya
--     pasan current_tenant(), así que es behavior-preserving.
--   · Si tiene un caller INTERNO legítimo con tenant≠actual (provisioning) → patrón
--     current_user: la llamada directa del cliente ('authenticated'/'anon') se restringe;
--     la interna (corre como owner) pasa libre.
--   · Funciones de mantenimiento (pg_cron) expuestas a authenticated → revoke (cron
--     corre como superusuario → no se afecta).
-- ============================================================================

-- ── G3-8/10/11/12 · Funciones de pg_cron NO deben ser invocables por usuarios ────────────────
-- (jobs 1/2/12/30). accrue_leave_balances re-acumularía licencias de TODOS los tenants;
-- consolidate_and_purge_analytics purgaría a destiempo; las otras son de plataforma.
revoke all on function public.create_monthly_partitions()        from authenticated, public;
revoke all on function public.consolidate_and_purge_analytics()  from authenticated, public;
revoke all on function public.accrue_leave_balances()            from authenticated, public;
revoke all on function public.sentinel_gl_integrity()            from authenticated, public;

-- ── G3-6/7 · auto_map_categories: valida rol del llamador pero operaba sobre p_tenant_id ──────
-- Caller interno set_gl_enabled ya pasa current_tenant(); el app pasa el tenant actual.
-- → forzar current_tenant() (p_tenant_id queda vestigial). is_ceo_or_above() se mantiene.
create or replace function public.auto_map_categories(p_tenant_id uuid)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$
declare _cat record; _code text; _acc uuid; _mapped int := 0; _remaining int := 0;
        _t uuid := current_tenant();   -- ignora el param del cliente
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado'; end if;
  for _cat in select id from public.categories
    where tenant_id = _t and kind in ('expense','income') and active and account_id is null
  loop
    _code := public._category_to_account_code(_cat.id);
    if _code in ('6900','4300') then _remaining := _remaining + 1; continue; end if;
    select id into _acc from public.chart_of_accounts
      where tenant_id = _t and account_code = _code and not is_header and active limit 1;
    if _acc is null then _remaining := _remaining + 1; continue; end if;
    update public.categories set account_id = _acc where id = _cat.id;
    _mapped := _mapped + 1;
  end loop;
  return jsonb_build_object('mapped', _mapped, 'remaining', _remaining);
end $function$;

-- ── G3-4 · record_stop_payment: leía el stop por id SIN filtro de tenant ──────────────────────
create or replace function public.record_stop_payment(p_stop_id uuid, p_amount numeric, p_payment_method_id uuid DEFAULT NULL::uuid, p_received numeric DEFAULT NULL::numeric, p_change numeric DEFAULT NULL::numeric, p_evidence jsonb DEFAULT '[]'::jsonb)
 returns void language plpgsql security definer set search_path to 'public'
as $function$
declare _s public.route_stops%rowtype; _r public.service_routes%rowtype; _cat uuid; _pm uuid; _inc uuid;
begin
  select * into _s from public.route_stops where id = p_stop_id and tenant_id = current_tenant();  -- filtro de tenant (raíz G3-4)
  if not found then raise exception 'stop not found'; end if;
  select * into _r from public.service_routes where id = _s.route_id;
  if not (public.can_access_module('routes','edit') or _r.created_by = auth.uid() or _r.assigned_to = auth.uid())
    then raise exception 'not authorized'; end if;
  if _s.linked_income_id is not null then raise exception 'Cobro ya registrado'; end if;
  _pm := p_payment_method_id;
  if _pm is null then
    select id into _pm from public.categories where tenant_id = current_tenant() and kind = 'payment_method' and label = 'Efectivo' limit 1;
    if _pm is null then insert into public.categories(tenant_id,kind,label,sort) values (current_tenant(),'payment_method','Efectivo',90) returning id into _pm; end if;
  end if;
  if coalesce(p_amount,0) > 0 then
    select id into _cat from public.categories where tenant_id = current_tenant() and kind = 'income' and label = 'Servicio de ruta' limit 1;
    if _cat is null then insert into public.categories(tenant_id,kind,label,sort) values (current_tenant(),'income','Servicio de ruta',90) returning id into _cat; end if;
    insert into public.income(tenant_id,category_id,payment_method_id,amount,income_date,notes,evidence_urls,created_by,customer_id,client_reference)
      values (current_tenant(),_cat,_pm,p_amount,_r.route_date,
        'Ruta: '||coalesce(_s.client_name,'')||' - '||coalesce(_s.service_type,''), p_evidence, auth.uid(),
        _s.customer_id, nullif(trim(coalesce(_s.client_name,'')),''))
      returning id into _inc;
  end if;
  update public.route_stops set actual_amount=p_amount, payment_method_id=_pm,
    amount_received=p_received, change_amount=p_change, evidence_urls=p_evidence,
    pending_collection=false, linked_income_id=_inc where id=p_stop_id;
end $function$;

-- ── G3-9 · complete_onboarding_task: buscaba la tarea por id SIN filtro de tenant ─────────────
-- La rama is_ceo_or_above() completaba tareas de onboarding de OTRO tenant.
create or replace function public.complete_onboarding_task(p_task_id uuid, p_signature_data text DEFAULT NULL::text, p_document_url text DEFAULT NULL::text, p_notes text DEFAULT NULL::text)
 returns void language plpgsql security definer set search_path to 'public'
as $function$
declare tk record; _done int; _emp text; _ceo uuid;
begin
  select t.*, c.employee_id as ck_emp, c.id as cid into tk from public.onboarding_tasks t
    join public.onboarding_checklists c on c.id = t.checklist_id
    where t.id = p_task_id and t.tenant_id = current_tenant();  -- filtro de tenant (raíz G3-9)
  if tk.id is null then raise exception 'Tarea no encontrada'; end if;
  if not (public.is_ceo_or_above() or (tk.ck_emp = auth.uid() and tk.assigned_to = 'employee')) then raise exception 'No autorizado'; end if;
  if tk.status = 'completed' then return; end if;
  if tk.requires_signature and nullif(p_signature_data, '') is null then raise exception 'Requiere firma'; end if;
  if tk.requires_document and nullif(p_document_url, '') is null then raise exception 'Requiere documento'; end if;
  if tk.linked_training_id is not null and not exists (select 1 from public.training_enrollments where employee_id = tk.ck_emp and course_id = tk.linked_training_id and status = 'completed') then
    raise exception 'Completa primero el curso vinculado'; end if;
  update public.onboarding_tasks set status = 'completed', completed_at = now(), completed_by = auth.uid(),
    signature_data = p_signature_data, document_url = p_document_url, notes = p_notes, updated_at = now() where id = p_task_id;
  select count(*) filter (where status in ('completed','skipped')) into _done from public.onboarding_tasks where checklist_id = tk.cid;
  update public.onboarding_checklists set completed_tasks = _done,
    status = case when _done >= total_tasks then 'completed' else status end,
    completed_at = case when _done >= total_tasks then now() else completed_at end, updated_at = now() where id = tk.cid;
  select full_name into _emp from public.profiles where id = tk.ck_emp;
  for _ceo in select user_id from public.user_roles where tenant_id = tk.tenant_id and role in ('ceo','coo','superadmin') loop
    begin perform public._notify_user(tk.tenant_id, _ceo, 'onboarding_task', 'Onboarding', coalesce(_emp,'') || ' completó: ' || tk.title, 'onboarding', tk.cid); exception when others then null; end;
  end loop;
end $function$;

-- ── G3-5 · seed_pr_payroll_preset: sin authz, sembraba reglas en el tid del cliente ───────────
-- Caller interno create_trial_tenant pasa un tenant≠actual (provisioning) → patrón current_user:
-- la llamada directa del cliente se restringe a su tenant + payroll/edit; la interna (owner) pasa.
create or replace function public.seed_pr_payroll_preset(tid uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $function$
begin
  if current_user in ('authenticated','anon') then
    if tid is distinct from current_tenant() then
      raise exception 'No autorizado: solo tu propio tenant' using errcode = '42501'; end if;
    if not public.can_access_module('payroll','edit') then
      raise exception 'No autorizado' using errcode = '42501'; end if;
  end if;
  insert into public.payroll_deduction_rules (tenant_id, label, applies_to, calc_type, rate, base_source, wage_cap, frequency, country_code, notes, sort) values
    (tid,'FICA Empleado','employee','percentage',6.2,'gross_salary',184500,'per_pay_period','PR','Seguro Social. Cap anual $184,500 (sin tope YTD en v1).',1),
    (tid,'Medicare Empleado','employee','percentage',1.45,'gross_salary',null,'per_pay_period','PR','Sin cap de base.',2),
    (tid,'SINOT','employee','percentage',0.6,'gross_salary',9000,'per_pay_period','PR','Incapacidad. Base primeros $9,000/año.',3),
    (tid,'Contribución PR (ISR)','employee','percentage',0,'gross_salary',null,'per_pay_period','PR','Configurable — tabla progresiva. Consulte su CPA.',4),
    (tid,'FICA Patronal','employer','percentage',6.2,'gross_salary',184500,'per_pay_period','PR','Costo patronal.',5),
    (tid,'Medicare Patronal','employer','percentage',1.45,'gross_salary',null,'per_pay_period','PR','Costo patronal.',6),
    (tid,'Desempleo PR (PRUI)','employer','percentage',2.5,'gross_salary',7000,'per_pay_period','PR','Base primeros $7,000/año (sin tope YTD en v1).',7),
    (tid,'FUTA','employer','percentage',0.6,'gross_salary',7000,'per_pay_period','PR','Base primeros $7,000/año (sin tope YTD en v1).',8),
    (tid,'CFSE','employer','percentage',0,'gross_salary',null,'per_pay_period','PR','Configurable — varía por industria. Consulte su CPA.',9),
    (tid,'Retención Contratista','contractor','percentage',10,'contract_payment',null,'per_pay_period','PR','Sobre pagos >$500. Remitir a Hacienda día 15.',10)
  on conflict (tenant_id, label) do nothing;

  update public.categories set expense_class='fixed'    where tenant_id=tid and kind='expense' and label='Renta';
  update public.categories set expense_class='variable' where tenant_id=tid and kind='expense' and label='Insumos';
  insert into public.categories (tenant_id, kind, label, sort, expense_class) values
    (tid,'expense','Servicios',4,'fixed'),(tid,'expense','Gasolina',5,'variable')
  on conflict (tenant_id, kind, label) do nothing;
end; $function$;

-- ── G3-1/2/3 · calculate_payroll_deductions: p_tenant_id overridable + lee YTD de otro empleado ─
-- Se parte en: (core) computación pura por tenant, NO otorgada a nadie, y (wrapper público) que
-- añade autz + fuerza current_tenant() (ignora p_tenant_id del cliente → mata la fuga cross-tenant).
create or replace function public._payroll_deductions_core(
  p_tenant uuid, p_gross numeric, p_worker_type text, p_employee_id uuid,
  p_external_worker_id uuid, p_pay_date date, p_exclude_id uuid)
 returns jsonb language sql stable security definer set search_path to 'public'
as $function$
  with ytd as (
    select coalesce(sum(gross_salary), 0) as prior
    from public.payroll
    where tenant_id = p_tenant and deleted_at is null
      and extract(year from pay_date) = extract(year from p_pay_date)
      and (p_exclude_id is null or id <> p_exclude_id)
      and ((p_employee_id is not null and employee_id = p_employee_id)
        or (p_external_worker_id is not null and external_worker_id = p_external_worker_id))
  ),
  r as (
    select d.label, d.applies_to, d.rate, b.base,
      case when d.calc_type = 'fixed_amount' then d.rate else round(b.base * d.rate / 100, 2) end as amt
    from public.payroll_deduction_rules d
    cross join lateral (
      select case when d.wage_cap is null then p_gross
                  else greatest(0, least(p_gross, d.wage_cap - (select prior from ytd))) end as base
    ) b
    where d.tenant_id = p_tenant and d.active
      and d.applies_to = any(case when p_worker_type <> 'employee' then array['contractor'] else array['employee','employer'] end)
  ),
  a as (
    select
      coalesce(jsonb_agg(jsonb_build_object('label',label,'rate',rate,'base',base,'amount',amt) order by label) filter (where applies_to in ('employee','contractor')),'[]'::jsonb) as ded,
      coalesce(jsonb_agg(jsonb_build_object('label',label,'rate',rate,'base',base,'amount',amt) order by label) filter (where applies_to='employer'),'[]'::jsonb) as con,
      coalesce(sum(amt) filter (where applies_to in ('employee','contractor')),0) as ted,
      coalesce(sum(amt) filter (where applies_to='employer'),0) as tec
    from r
  )
  select jsonb_build_object('gross',p_gross,'ytd_prior',(select prior from ytd),
    'employee_deductions',ded,'employer_contributions',con,
    'total_employee_deductions',ted,'total_employer_contributions',tec,
    'net_salary',p_gross-ted,'total_employer_cost',p_gross+tec) from a;
$function$;
revoke all on function public._payroll_deductions_core(uuid,numeric,text,uuid,uuid,date,uuid) from public, anon, authenticated;

create or replace function public.calculate_payroll_deductions(
  p_tenant_id uuid DEFAULT current_tenant(), p_gross numeric DEFAULT 0, p_worker_type text DEFAULT 'employee'::text,
  p_employee_id uuid DEFAULT NULL::uuid, p_external_worker_id uuid DEFAULT NULL::uuid,
  p_pay_date date DEFAULT CURRENT_DATE, p_exclude_id uuid DEFAULT NULL::uuid)
 returns jsonb language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  -- Autz + fuerza tenant: ignora p_tenant_id del cliente (cerraba fuga cross-tenant de YTD/reglas).
  if current_tenant() is null
     or not (public.can_access_module('payroll','view') or public.can_access_module('payroll','create') or public.can_access_module('payroll','edit')) then
    raise exception 'No autorizado para cálculo de nómina' using errcode = '42501';
  end if;
  return public._payroll_deductions_core(current_tenant(), p_gross, p_worker_type, p_employee_id, p_external_worker_id, p_pay_date, p_exclude_id);
end $function$;

-- ── G1-8 · payroll acepta net_salary/deducciones del cliente ─────────────────────────────────
-- Trigger que recomputa los totales desde el gross con el MISMO motor (core), server-authoritative.
-- SECURITY DEFINER para poder invocar el core (revocado a authenticated). Pasa new.tenant_id
-- (la RLS lo fija a current_tenant()). No corrompe históricos: solo afecta inserts/updates nuevos.
create or replace function public._payroll_recompute()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
declare _c jsonb;
begin
  if tg_op = 'UPDATE'
     and new.gross_salary       is not distinct from old.gross_salary
     and new.worker_type        is not distinct from old.worker_type
     and new.employee_id        is not distinct from old.employee_id
     and new.external_worker_id is not distinct from old.external_worker_id
     and new.pay_date           is not distinct from old.pay_date then
    return new;  -- nada que afecte el cálculo cambió → cero churn
  end if;
  _c := public._payroll_deductions_core(new.tenant_id, coalesce(new.gross_salary,0),
          coalesce(new.worker_type,'employee'), new.employee_id, new.external_worker_id,
          coalesce(new.pay_date, current_date), new.id);
  new.deductions_employee    := coalesce(_c->'employee_deductions', '[]'::jsonb);
  new.contributions_employer := coalesce(_c->'employer_contributions', '[]'::jsonb);
  new.net_salary             := coalesce((_c->>'net_salary')::numeric, coalesce(new.gross_salary,0));
  new.total_employer_cost    := coalesce((_c->>'total_employer_cost')::numeric, coalesce(new.gross_salary,0));
  return new;
end $function$;

drop trigger if exists trg_payroll_recompute on public.payroll;
create trigger trg_payroll_recompute before insert or update on public.payroll
  for each row execute function public._payroll_recompute();

-- VERIFICACIÓN (tras aplicar):
--   -- (a) usuario no-finanzas llama calculate_payroll_deductions → 42501
--   -- (b) finanzas pasa p_tenant_id de OTRO tenant → se ignora (usa current_tenant); YTD ajeno = 0
--   -- (c) insert directo en payroll con net_salary=1 y gross=1000 → trigger lo recomputa (net real)
--   -- (d) auto_map_categories(p_tenant_id=OTRO) como cliente → opera sobre current_tenant()
--   -- (e) record_stop_payment(stop de OTRO tenant) → 'stop not found'
--   -- (f) complete_onboarding_task(tarea de OTRO tenant) como CEO → 'Tarea no encontrada'
--   -- (g) seed_pr_payroll_preset(tid=OTRO) como cliente → 42501 ; create_trial_tenant sigue OK (owner)
--   -- (h) usuario llama accrue_leave_balances/consolidate_and_purge_analytics/create_monthly_partitions/sentinel_gl_integrity → permission denied; pg_cron sigue OK
