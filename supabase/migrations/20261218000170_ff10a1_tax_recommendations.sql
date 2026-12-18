-- FF-10a.1 · Recomendaciones ejecutables DERIVADAS del paquete sellado (NO re-sella el motor).
-- El paquete (optimizer_runs.package->'deductions') ya trae code/name/category/risk/statute_citation/
-- savings_estimate/basis_amount/confidence/cpa_review_required. Aqui materializamos cada deduccion como una
-- RECOMENDACION con ciclo de aprobacion dura (is_ceo_or_above + consentimiento CPA en zonas de riesgo o modo
-- agresivo). Rastro en forensic_mode_audit_log. Candado de contenido IDENTICO al paquete (entitlement
-- unlocked OR is_platform_subsidized). Precedente de derivacion: FF-6c.4 Observaciones.

-- 1) Tabla de recomendaciones (una por tenant+mes+codigo del catalogo).
create table if not exists public.tax_recommendations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  period_month date not null,
  code text not null,
  title text not null,
  category text,
  risk text,
  savings_estimate numeric not null default 0,
  basis_amount numeric,
  statute_citation text,
  confidence numeric,
  requires_cpa boolean not null default false,
  status text not null default 'proposed' check (status in ('proposed','approved','rejected','executed')),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  rejected_reason text,
  executed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, period_month, code)
);
alter table public.tax_recommendations enable row level security;
drop policy if exists tax_rec_tenant_select on public.tax_recommendations;
create policy tax_rec_tenant_select on public.tax_recommendations
  for select to authenticated using (tenant_id = public.current_tenant());
-- Sin policy insert/update/delete: RLS deniega esas operaciones a authenticated; toda escritura va por
-- las RPC DEFINER de abajo (que filtran el tenant explicito). Defensa en profundidad:
revoke insert, update, delete on public.tax_recommendations from anon, authenticated;

-- 2) Bitacora de auditoria de las acciones duras (solo gestion la lee).
create table if not exists public.forensic_mode_audit_log (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  recommendation_id uuid references public.tax_recommendations(id) on delete set null,
  action text not null,
  from_status text,
  to_status text,
  actor uuid references auth.users(id),
  note text,
  created_at timestamptz not null default now()
);
alter table public.forensic_mode_audit_log enable row level security;
drop policy if exists fmal_tenant_select on public.forensic_mode_audit_log;
create policy fmal_tenant_select on public.forensic_mode_audit_log
  for select to authenticated using (tenant_id = public.current_tenant() and public.is_ceo_or_above());
revoke insert, update, delete on public.forensic_mode_audit_log from anon, authenticated;

-- 3) Generar/refrescar recomendaciones desde el paquete del mes (derivacion; no toca el motor).
create or replace function public.forense_generate_recommendations(p_period_month date)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_run public.optimizer_runs%rowtype;
  v_unlocked boolean;
  v_ded jsonb;
  v_n integer := 0;
  v_req boolean;
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  select * into v_run from public.optimizer_runs
    where tenant_id = v_tenant and period_month = p_period_month;
  if not found or v_run.status <> 'ready' or v_run.package is null then return 0; end if;
  select coalesce(e.status = 'unlocked', false) into v_unlocked
    from public.optimizer_entitlements e
    where e.tenant_id = v_tenant and e.period_month = p_period_month;
  if not (coalesce(v_unlocked, false) or public.is_platform_subsidized(v_tenant)) then
    raise exception 'LOCKED';
  end if;
  for v_ded in select * from jsonb_array_elements(coalesce(v_run.package->'deductions', '[]'::jsonb)) loop
    if coalesce(v_ded->>'code','') = '' then continue; end if;
    v_req := coalesce((v_ded->>'cpa_review_required')::boolean, false)
             or coalesce((v_ded->>'savings_estimate')::numeric, 0) > 5000;
    insert into public.tax_recommendations as r
      (tenant_id, period_month, code, title, category, risk, savings_estimate, basis_amount,
       statute_citation, confidence, requires_cpa)
    values (v_tenant, p_period_month, v_ded->>'code', coalesce(nullif(v_ded->>'name',''), v_ded->>'code'),
       v_ded->>'category', v_ded->>'risk', coalesce((v_ded->>'savings_estimate')::numeric, 0),
       nullif(v_ded->>'basis_amount','')::numeric, v_ded->>'statute_citation',
       nullif(v_ded->>'confidence','')::numeric, v_req)
    on conflict (tenant_id, period_month, code) do update
      set title = excluded.title, category = excluded.category, risk = excluded.risk,
          savings_estimate = excluded.savings_estimate, basis_amount = excluded.basis_amount,
          statute_citation = excluded.statute_citation, confidence = excluded.confidence,
          requires_cpa = excluded.requires_cpa, updated_at = now()
      where r.status = 'proposed';  -- nunca pisa una decision humana ya tomada
    v_n := v_n + 1;
  end loop;
  insert into public.forensic_mode_audit_log (tenant_id, action, note)
    values (v_tenant, 'generate', 'period=' || to_char(p_period_month, 'YYYY-MM-DD') || ' n=' || v_n);
  return v_n;
end; $$;
revoke all on function public.forense_generate_recommendations(date) from public, anon;
grant execute on function public.forense_generate_recommendations(date) to authenticated;

-- 4) Accion dura sobre una recomendacion (aprobar/rechazar/ejecutar). Gate is_ceo_or_above + consentimiento CPA.
create or replace function public.forense_recommendation_act(
  p_id uuid, p_action text, p_reason text default null, p_cpa_ack boolean default false)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_rec public.tax_recommendations%rowtype;
  v_mode text;
  v_from text;
  v_to text;
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_action not in ('approve','reject','execute') then raise exception 'BAD_ACTION'; end if;
  select * into v_rec from public.tax_recommendations
    where id = p_id and tenant_id = v_tenant for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  v_from := v_rec.status;
  select mode into v_mode from public.forensic_mode_settings where tenant_id = v_tenant;
  -- Consentimiento CPA obligatorio para zonas de riesgo (requires_cpa) o modo agresivo, antes de aprobar/ejecutar.
  if p_action in ('approve','execute')
     and (v_rec.requires_cpa or coalesce(v_mode, 'off') = 'aggressive')
     and not p_cpa_ack then
    raise exception 'CPA_REVIEW_REQUIRED';
  end if;
  if p_action = 'approve' then
    v_to := 'approved';
    update public.tax_recommendations
      set status = 'approved', approved_by = auth.uid(), approved_at = now(),
          rejected_reason = null, updated_at = now() where id = p_id;
  elsif p_action = 'reject' then
    v_to := 'rejected';
    update public.tax_recommendations
      set status = 'rejected', rejected_reason = p_reason, updated_at = now() where id = p_id;
  else  -- execute: solo desde approved (adopcion del tenant con su CPA; sin efecto externo)
    if v_rec.status <> 'approved' then raise exception 'NOT_APPROVED'; end if;
    v_to := 'executed';
    update public.tax_recommendations
      set status = 'executed', executed_at = now(), updated_at = now() where id = p_id;
  end if;
  insert into public.forensic_mode_audit_log
    (tenant_id, recommendation_id, action, from_status, to_status, actor, note)
    values (v_tenant, p_id, p_action, v_from, v_to, auth.uid(), p_reason);
  return v_to;
end; $$;
revoke all on function public.forense_recommendation_act(uuid, text, text, boolean) from public, anon;
grant execute on function public.forense_recommendation_act(uuid, text, text, boolean) to authenticated;

-- 5) Lectura de las recomendaciones del mes (candado identico al paquete). p_period_month null = ultimo mes ready.
create or replace function public.get_forense_recommendations(p_period_month date default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_month date := p_period_month;
  v_unlocked boolean;
  v_items jsonb;
  v_mode text;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  if v_month is null then
    select max(period_month) into v_month from public.optimizer_runs
      where tenant_id = v_tenant and status = 'ready';
  end if;
  if v_month is null then return jsonb_build_object('state','none'); end if;
  select coalesce(e.status = 'unlocked', false) into v_unlocked
    from public.optimizer_entitlements e
    where e.tenant_id = v_tenant and e.period_month = v_month;
  if not (coalesce(v_unlocked, false) or public.is_platform_subsidized(v_tenant)) then
    return jsonb_build_object('state','locked','period', to_char(v_month, 'YYYY-MM-DD'));
  end if;
  select mode into v_mode from public.forensic_mode_settings where tenant_id = v_tenant;
  select coalesce(jsonb_agg(to_jsonb(r) order by r.savings_estimate desc), '[]'::jsonb)
    into v_items from public.tax_recommendations r
    where r.tenant_id = v_tenant and r.period_month = v_month;
  return jsonb_build_object(
    'state','unlocked', 'period', to_char(v_month, 'YYYY-MM-DD'),
    'mode', coalesce(v_mode, 'off'), 'can_act', public.is_ceo_or_above(), 'items', v_items);
end; $$;
revoke all on function public.get_forense_recommendations(date) from public, anon;
grant execute on function public.get_forense_recommendations(date) to authenticated;
