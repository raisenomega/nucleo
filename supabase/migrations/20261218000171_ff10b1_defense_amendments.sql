-- FF-10b.1 · Expediente de defensa + borradores de planillas enmendadas (DERIVADOS del paquete sellado).
-- Defensa = las recomendaciones APROBADAS/EJECUTADAS del mes, cada una con cita legal + base + procedencia
-- (source_account del paquete). Enmiendas = borradores derivados de los findings[] del paquete (dinero dejado
-- en la mesa en periodos presentados). Candado IDENTICO al paquete (entitlement unlocked OR is_platform_subsidized).
-- Escritura SOLO por RPC DEFINER. No toca el motor sellado.

-- 1) Expediente de defensa (uno por tenant+mes).
create table if not exists public.tax_defense_packages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  period_month date not null,
  content jsonb not null default '{}',
  status text not null default 'draft' check (status in ('draft','ready')),
  built_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (tenant_id, period_month)
);
alter table public.tax_defense_packages enable row level security;
drop policy if exists tax_def_tenant_select on public.tax_defense_packages;
create policy tax_def_tenant_select on public.tax_defense_packages
  for select to authenticated using (tenant_id = public.current_tenant());
revoke insert, update, delete on public.tax_defense_packages from anon, authenticated;

-- 2) Borradores de planillas enmendadas (uno por tenant+mes+descripcion del finding).
create table if not exists public.amended_returns (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  period_month date not null,
  form_code text,
  description text not null,
  amount numeric not null default 0,
  account text,
  severity text,
  citation text,
  status text not null default 'draft' check (status in ('draft','filed','dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, period_month, description)
);
alter table public.amended_returns enable row level security;
drop policy if exists amended_tenant_select on public.amended_returns;
create policy amended_tenant_select on public.amended_returns
  for select to authenticated using (tenant_id = public.current_tenant());
revoke insert, update, delete on public.amended_returns from anon, authenticated;

-- 3) Construir el expediente de defensa desde las recomendaciones aprobadas/ejecutadas del mes.
create or replace function public.forense_build_defense(p_period_month date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_run public.optimizer_runs%rowtype;
  v_unlocked boolean;
  v_items jsonb;
  v_total numeric;
  v_content jsonb;
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  select * into v_run from public.optimizer_runs
    where tenant_id = v_tenant and period_month = p_period_month;
  if not found or v_run.status <> 'ready' then return jsonb_build_object('state','none'); end if;
  select coalesce(e.status = 'unlocked', false) into v_unlocked from public.optimizer_entitlements e
    where e.tenant_id = v_tenant and e.period_month = p_period_month;
  if not (coalesce(v_unlocked, false) or public.is_platform_subsidized(v_tenant)) then raise exception 'LOCKED'; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'code', r.code, 'title', r.title, 'risk', r.risk,
      'statute_citation', r.statute_citation, 'basis_amount', r.basis_amount,
      'savings_estimate', r.savings_estimate, 'status', r.status,
      'provenance', (select d->>'source_account'
                     from jsonb_array_elements(coalesce(v_run.package->'deductions', '[]'::jsonb)) d
                     where d->>'code' = r.code limit 1)
    ) order by r.savings_estimate desc), '[]'::jsonb), coalesce(sum(r.savings_estimate), 0)
    into v_items, v_total
    from public.tax_recommendations r
    where r.tenant_id = v_tenant and r.period_month = p_period_month and r.status in ('approved','executed');
  v_content := jsonb_build_object('items', v_items, 'total_savings', v_total, 'count', jsonb_array_length(v_items));
  insert into public.tax_defense_packages as p (tenant_id, period_month, content, status, built_at)
    values (v_tenant, p_period_month, v_content, 'ready', now())
    on conflict (tenant_id, period_month) do update
      set content = excluded.content, status = 'ready', built_at = now();
  insert into public.forensic_mode_audit_log (tenant_id, action, note)
    values (v_tenant, 'build_defense', 'period=' || to_char(p_period_month, 'YYYY-MM-DD'));
  return jsonb_build_object('state','ready','period', to_char(p_period_month, 'YYYY-MM-DD'), 'content', v_content);
end; $$;
revoke all on function public.forense_build_defense(date) from public, anon;
grant execute on function public.forense_build_defense(date) to authenticated;

-- 4) Leer el expediente de defensa (candado del paquete). p_period_month null = ultimo mes ready.
create or replace function public.get_forense_defense(p_period_month date default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_month date := p_period_month;
  v_unlocked boolean;
  v_row public.tax_defense_packages%rowtype;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  if v_month is null then
    select max(period_month) into v_month from public.optimizer_runs where tenant_id = v_tenant and status = 'ready';
  end if;
  if v_month is null then return jsonb_build_object('state','none'); end if;
  select coalesce(e.status = 'unlocked', false) into v_unlocked from public.optimizer_entitlements e
    where e.tenant_id = v_tenant and e.period_month = v_month;
  if not (coalesce(v_unlocked, false) or public.is_platform_subsidized(v_tenant)) then
    return jsonb_build_object('state','locked','period', to_char(v_month, 'YYYY-MM-DD'));
  end if;
  select * into v_row from public.tax_defense_packages where tenant_id = v_tenant and period_month = v_month;
  if not found then return jsonb_build_object('state','empty','period', to_char(v_month, 'YYYY-MM-DD')); end if;
  return jsonb_build_object('state','ready','period', to_char(v_month, 'YYYY-MM-DD'),
    'content', v_row.content, 'built_at', v_row.built_at);
end; $$;
revoke all on function public.get_forense_defense(date) from public, anon;
grant execute on function public.get_forense_defense(date) to authenticated;

-- 5) Construir borradores de enmiendas desde los findings[] del paquete del mes.
create or replace function public.forense_build_amendments(p_period_month date)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_run public.optimizer_runs%rowtype;
  v_unlocked boolean;
  v_f jsonb;
  v_n integer := 0;
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  select * into v_run from public.optimizer_runs
    where tenant_id = v_tenant and period_month = p_period_month;
  if not found or v_run.status <> 'ready' or v_run.package is null then return 0; end if;
  select coalesce(e.status = 'unlocked', false) into v_unlocked from public.optimizer_entitlements e
    where e.tenant_id = v_tenant and e.period_month = p_period_month;
  if not (coalesce(v_unlocked, false) or public.is_platform_subsidized(v_tenant)) then raise exception 'LOCKED'; end if;
  for v_f in select * from jsonb_array_elements(coalesce(v_run.package->'findings', '[]'::jsonb)) loop
    if coalesce(v_f->>'description','') = '' then continue; end if;
    insert into public.amended_returns as a (tenant_id, period_month, description, amount, account, severity)
      values (v_tenant, p_period_month, v_f->>'description', coalesce((v_f->>'amount')::numeric, 0),
              v_f->>'account', v_f->>'severity')
    on conflict (tenant_id, period_month, description) do update
      set amount = excluded.amount, account = excluded.account, severity = excluded.severity, updated_at = now()
      where a.status = 'draft';  -- no pisa una decision humana (filed/dismissed)
    v_n := v_n + 1;
  end loop;
  insert into public.forensic_mode_audit_log (tenant_id, action, note)
    values (v_tenant, 'build_amendments', 'period=' || to_char(p_period_month, 'YYYY-MM-DD') || ' n=' || v_n);
  return v_n;
end; $$;
revoke all on function public.forense_build_amendments(date) from public, anon;
grant execute on function public.forense_build_amendments(date) to authenticated;

-- 6) Leer los borradores de enmiendas (candado del paquete). p_period_month null = ultimo mes ready.
create or replace function public.get_forense_amendments(p_period_month date default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_month date := p_period_month;
  v_unlocked boolean;
  v_items jsonb;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  if v_month is null then
    select max(period_month) into v_month from public.optimizer_runs where tenant_id = v_tenant and status = 'ready';
  end if;
  if v_month is null then return jsonb_build_object('state','none'); end if;
  select coalesce(e.status = 'unlocked', false) into v_unlocked from public.optimizer_entitlements e
    where e.tenant_id = v_tenant and e.period_month = v_month;
  if not (coalesce(v_unlocked, false) or public.is_platform_subsidized(v_tenant)) then
    return jsonb_build_object('state','locked','period', to_char(v_month, 'YYYY-MM-DD'));
  end if;
  select coalesce(jsonb_agg(to_jsonb(a) order by a.amount desc), '[]'::jsonb) into v_items
    from public.amended_returns a where a.tenant_id = v_tenant and a.period_month = v_month;
  return jsonb_build_object('state','unlocked','period', to_char(v_month, 'YYYY-MM-DD'),
    'can_act', public.is_ceo_or_above(), 'items', v_items);
end; $$;
revoke all on function public.get_forense_amendments(date) from public, anon;
grant execute on function public.get_forense_amendments(date) to authenticated;

-- 7) Accion sobre un borrador de enmienda (marcar presentada/descartada). Gate is_ceo_or_above + rastro.
create or replace function public.forense_amendment_act(p_id uuid, p_action text)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_row public.amended_returns%rowtype;
  v_to text;
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_action not in ('file','dismiss') then raise exception 'BAD_ACTION'; end if;
  select * into v_row from public.amended_returns where id = p_id and tenant_id = v_tenant for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  v_to := case when p_action = 'file' then 'filed' else 'dismissed' end;
  update public.amended_returns set status = v_to, updated_at = now() where id = p_id;
  insert into public.forensic_mode_audit_log (tenant_id, action, from_status, to_status, actor, note)
    values (v_tenant, 'amendment_' || p_action, v_row.status, v_to, auth.uid(), v_row.description);
  return v_to;
end; $$;
revoke all on function public.forense_amendment_act(uuid, text) from public, anon;
grant execute on function public.forense_amendment_act(uuid, text) to authenticated;
