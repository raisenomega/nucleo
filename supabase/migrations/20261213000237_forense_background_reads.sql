-- FF-6b · Capa de LECTURA background-safe para el motor Optimizer Forense (FF-6c).
-- PROBLEMA (auditoría read-only 2026-12-14): el motor correrá en una Edge service_role SIN usuario.
-- Las RPC de lectura existentes (get_income_statement, get_trial_balance, get_forensic_mode,
-- get_deductions_catalog, get_business_profile, get_company_people) resuelven el tenant con
-- current_tenant() (=NULL sin JWT) y/o gatean con can_access_module (=false sin usuario) → devuelven
-- VACÍO en background. SOLUCIÓN (decisión del dueño): variantes _for(p_tenant_id) SECURITY DEFINER que
-- SIEMPRE filtran por el p_tenant_id recibido, SIN gate de usuario, revoke public/anon/authenticated,
-- GRANT solo a service_role (patrón stripe-webhook / get_tenant_ai_key). El Edge jamás toca tablas base
-- directo ni llama current_tenant(): solo estas RPC con tenant explícito. service_role bypasea RLS, pero
-- el aislamiento lo garantiza el filtro explícito, no la RLS.
-- NOTA: NO llevan can_access_module porque no hay usuario; el acceso lo cierra el grant service_role-only.

-- 1) Estado de Resultados (P&L) por tenant explícito. Espejo de get_income_statement SIN el gate de usuario.
create or replace function public.get_income_statement_for(
  p_tenant_id uuid, p_year int, p_month_from int default 1, p_month_to int default 12)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _r jsonb;
begin
  with pl as (
    select a.account_type, a.account_code, a.account_name,
      round(case when a.account_type='revenue' then sum(l.credit)-sum(l.debit) else sum(l.debit)-sum(l.credit) end, 2) as amount
    from public.journal_entry_lines l
    join public.journal_entries e on e.id=l.entry_id
    join public.chart_of_accounts a on a.id=l.account_id
    where e.tenant_id=p_tenant_id and e.status='posted' and not e.is_closing_entry
      and e.period_year=p_year and e.period_month between p_month_from and p_month_to
      and a.account_type in ('revenue','cogs','expense')
    group by a.account_type, a.account_code, a.account_name
    having sum(l.debit)<>0 or sum(l.credit)<>0
  ),
  sect as (
    select case when account_type in ('revenue','cogs') then account_type
                when account_code like '7%' then 'nonop' else 'opex' end as grp,
      jsonb_agg(jsonb_build_object('code',account_code,'name',account_name,'amount',amount) order by account_code) accounts,
      sum(amount) total
    from pl group by 1
  ),
  tot as (select
    coalesce((select total from sect where grp='revenue'),0) r, coalesce((select total from sect where grp='cogs'),0) c,
    coalesce((select total from sect where grp='opex'),0) o, coalesce((select total from sect where grp='nonop'),0) n)
  select jsonb_build_object(
    'period', jsonb_build_object('year',p_year,'monthFrom',p_month_from,'monthTo',p_month_to),
    'revenue', coalesce((select accounts from sect where grp='revenue'),'[]'::jsonb),
    'cogs', coalesce((select accounts from sect where grp='cogs'),'[]'::jsonb),
    'opex', coalesce((select accounts from sect where grp='opex'),'[]'::jsonb),
    'nonop', coalesce((select accounts from sect where grp='nonop'),'[]'::jsonb),
    'summary', jsonb_build_object(
      'totalRevenue', r, 'totalCogs', c, 'grossProfit', r-c,
      'grossMarginPct', case when r<>0 then round(100*(r-c)/r,1) else 0 end,
      'totalOpex', o, 'operatingIncome', r-c-o,
      'operatingMarginPct', case when r<>0 then round(100*(r-c-o)/r,1) else 0 end,
      'totalNonOp', n, 'netIncome', r-c-o-n,
      'netMarginPct', case when r<>0 then round(100*(r-c-o-n)/r,1) else 0 end))
  into _r from tot;
  return _r;
end $function$;
revoke all on function public.get_income_statement_for(uuid, int, int, int) from public, anon, authenticated;
grant execute on function public.get_income_statement_for(uuid, int, int, int) to service_role;

-- 2) Balanza de comprobación por tenant explícito. Espejo de get_trial_balance SIN el gate de usuario.
create or replace function public.get_trial_balance_for(
  p_tenant_id uuid, p_year integer default null, p_month integer default null)
returns table(account_id uuid, account_code text, account_name text, account_type text, normal_balance text, total_debit numeric, total_credit numeric, balance numeric)
language sql stable security definer set search_path to 'public' as $function$
  select a.id, a.account_code, a.account_name, a.account_type, a.normal_balance,
    coalesce(sum(l.debit),0), coalesce(sum(l.credit),0),
    case when a.normal_balance = 'debit' then coalesce(sum(l.debit),0) - coalesce(sum(l.credit),0)
         else coalesce(sum(l.credit),0) - coalesce(sum(l.debit),0) end
  from public.chart_of_accounts a
  left join (
    select l.account_id, l.debit, l.credit
    from public.journal_entry_lines l
    join public.journal_entries e on e.id = l.entry_id
    where e.tenant_id = p_tenant_id and e.status = 'posted'
      and (p_year is null or e.period_year = p_year)
      and (p_month is null or e.period_month = p_month)
  ) l on l.account_id = a.id
  where a.tenant_id = p_tenant_id and a.active and not a.is_header
  group by a.id, a.account_code, a.account_name, a.account_type, a.normal_balance
  having coalesce(sum(l.debit),0) <> 0 or coalesce(sum(l.credit),0) <> 0
  order by a.account_code;
$function$;
revoke all on function public.get_trial_balance_for(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.get_trial_balance_for(uuid, integer, integer) to service_role;

-- 3) Modo forense por tenant explícito. Espejo de get_forensic_mode.
create or replace function public.get_forensic_mode_for(p_tenant_id uuid)
returns public.forensic_mode_settings language sql stable security definer set search_path = public as $$
  select * from public.forensic_mode_settings where tenant_id = p_tenant_id;
$$;
revoke all on function public.get_forensic_mode_for(uuid) from public, anon, authenticated;
grant execute on function public.get_forensic_mode_for(uuid) to service_role;

-- 4) Catálogo de deducciones (+eligibility) por tenant explícito. Globales (tenant_id null) + propias del tenant.
create or replace function public.get_deductions_catalog_for(p_tenant_id uuid, p_jurisdiction text default null)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'code',code,'jurisdiction',jurisdiction,'category',category,'title',title,
    'description',short_description,'citation',statute_citation,'subSection',sub_section,
    'risk',risk_level,'defenseRate',audit_defense_rate_pct,'formula',typical_savings_formula,
    'docs',documentation_required,'example',example_numeric,'cpaReview',requires_cpa_review,
    'structureChange',requires_structure_change,'eligibility',eligibility_criteria) order by jurisdiction, code), '[]'::jsonb)
  from public.deductions_catalog
  where active and (tenant_id is null or tenant_id = p_tenant_id)
    and (p_jurisdiction is null or jurisdiction = p_jurisdiction);
$$;
revoke all on function public.get_deductions_catalog_for(uuid, text) from public, anon, authenticated;
grant execute on function public.get_deductions_catalog_for(uuid, text) to service_role;

-- 5) Perfil del negocio por tenant explícito. Espejo de get_business_profile.
create or replace function public.get_business_profile_for(p_tenant_id uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select to_jsonb(r) from (
    select legal_name, display_name, contact_phone, fiscal_year_start_month,
      business_type, entity_type, ein, merchant_number, incorporation_number,
      fiscal_address, fiscal_city, fiscal_state, fiscal_zip, insurance_policy
    from public.tenants where id = p_tenant_id
  ) r;
$$;
revoke all on function public.get_business_profile_for(uuid) from public, anon, authenticated;
grant execute on function public.get_business_profile_for(uuid) to service_role;

-- 6) Jerarquía corporativa (quién firma, % participación) por tenant explícito. Espejo de get_company_people.
create or replace function public.get_company_people_for(p_tenant_id uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(r) order by r.person_role, r.full_name), '[]'::jsonb)
  from (
    select id, person_role, full_name, title, id_number, email, phone, ownership_pct, address, notes
    from public.company_people where tenant_id = p_tenant_id
  ) r;
$$;
revoke all on function public.get_company_people_for(uuid) from public, anon, authenticated;
grant execute on function public.get_company_people_for(uuid) to service_role;

-- 7) Guard fail-loud: ¿el tenant tiene asientos POSTED en ese período? Si no, el motor NO corre IA
--    (escribe status='failed' honesto "sin datos contables", nunca fabrica).
create or replace function public.optimizer_has_gl_for(p_tenant_id uuid, p_year int, p_month int)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.journal_entries
    where tenant_id = p_tenant_id and status = 'posted'
      and period_year = p_year and period_month = p_month
  );
$$;
revoke all on function public.optimizer_has_gl_for(uuid, int, int) from public, anon, authenticated;
grant execute on function public.optimizer_has_gl_for(uuid, int, int) to service_role;

-- 8) tax_obligations_for YA es tenant-explícito (tid uuid) pero fue revocado de authenticated y nunca se
--    otorgó a service_role → el motor no lo podía ejecutar. Re-grant SOLO a service_role.
revoke all on function public.tax_obligations_for(uuid, date, date) from public, anon;
grant execute on function public.tax_obligations_for(uuid, date, date) to service_role;

-- 9) Extender optimizer_patch_run para persistir el costo IA del run (columna ai_cost_usd existía huérfana).
--    DROP+CREATE con firma nueva (6 args). GOTCHA: CREATE reintroduce EXECUTE a PUBLIC → revocar de nuevo.
drop function if exists public.optimizer_patch_run(uuid, date, text, jsonb, jsonb);
create or replace function public.optimizer_patch_run(
  p_tenant_id uuid, p_period_month date, p_status text,
  p_package jsonb default null, p_provenance jsonb default null, p_ai_cost_usd numeric default null
) returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.optimizer_runs (tenant_id, period_month, status, package, provenance, ai_cost_usd, updated_at)
  values (p_tenant_id, p_period_month, p_status, p_package, p_provenance, p_ai_cost_usd, now())
  on conflict (tenant_id, period_month) do update
    set status = excluded.status, package = excluded.package, provenance = excluded.provenance,
        ai_cost_usd = coalesce(excluded.ai_cost_usd, public.optimizer_runs.ai_cost_usd), updated_at = now();
end; $$;
revoke all on function public.optimizer_patch_run(uuid, date, text, jsonb, jsonb, numeric) from public, anon, authenticated;
grant execute on function public.optimizer_patch_run(uuid, date, text, jsonb, jsonb, numeric) to service_role;
