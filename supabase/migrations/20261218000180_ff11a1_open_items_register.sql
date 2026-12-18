-- FF-11a.1 · Capa 6 (Audit Readiness), documento #6 Conciliacion de Balance Sheet, stack PDF-first.
-- Partidas abiertas de conciliacion (reconciling items) por cuenta del balance. La conciliacion en si se
-- arma downstream en la UI uniendo get_balance_sheet (ya vivo) con estas partidas. Candado del add-on
-- (forense_addon_active OR is_platform_subsidized): es un entregable del add-on, NO del paquete IA mensual.
-- Gestionar (alta/edicion/estado) = is_ceo_or_above. Motor sellado NO se toca. Correcciones del spec aplicadas:
-- current_tenant() (no current_tenant_id); age_days NO columna GENERATED (CURRENT_DATE no es inmutable) -> se
-- calcula en la RPC de lectura.
begin;

-- 1) Registro de partidas abiertas.
create table if not exists public.open_items_register (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  account_code text not null,
  account_name text,
  item_description text not null,
  amount numeric not null,
  opened_date date not null default current_date,
  expected_resolution_date date,
  status text not null default 'open' check (status in ('open','in_progress','resolved','escalated','written_off')),
  resolution_notes text,
  resolved_date date,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.open_items_register enable row level security;
drop policy if exists open_items_register_select on public.open_items_register;
create policy open_items_register_select on public.open_items_register
  for select to authenticated using (tenant_id = public.current_tenant());
revoke insert, update, delete on public.open_items_register from anon, authenticated;
create index if not exists open_items_register_tenant_idx on public.open_items_register (tenant_id, status);

-- 2) Alta / edicion de una partida (humano). Gate is_ceo_or_above + add-on activo. p_id null = alta.
create or replace function public.forense_open_item_upsert(
  p_account_code text, p_item_description text, p_amount numeric,
  p_opened_date date default null, p_expected_resolution_date date default null,
  p_account_name text default null, p_id uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant(); v_id uuid;
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if not exists (select 1 from public.tenants where id = v_tenant and forense_addon_active) then
    raise exception 'ADDON_INACTIVE'; end if;
  if coalesce(p_account_code, '') = '' or coalesce(p_item_description, '') = '' then raise exception 'BAD_INPUT'; end if;
  if p_id is null then
    insert into public.open_items_register
      (tenant_id, account_code, account_name, item_description, amount, opened_date, expected_resolution_date, created_by)
    values (v_tenant, p_account_code, nullif(p_account_name, ''), p_item_description, coalesce(p_amount, 0),
            coalesce(p_opened_date, current_date), p_expected_resolution_date, auth.uid())
    returning id into v_id;
  else
    update public.open_items_register set
      account_code = p_account_code, account_name = nullif(p_account_name, ''),
      item_description = p_item_description, amount = coalesce(p_amount, 0),
      opened_date = coalesce(p_opened_date, opened_date), expected_resolution_date = p_expected_resolution_date,
      updated_at = now()
    where id = p_id and tenant_id = v_tenant
    returning id into v_id;
    if v_id is null then raise exception 'NOT_FOUND'; end if;
  end if;
  return v_id;
end; $$;
revoke all on function public.forense_open_item_upsert(text, text, numeric, date, date, text, uuid) from public, anon;
grant execute on function public.forense_open_item_upsert(text, text, numeric, date, date, text, uuid) to authenticated;

-- 3) Cambiar estado de una partida (resolver/escalar/castigar). Gate is_ceo_or_above. resolved_date al cerrar.
create or replace function public.forense_open_item_act(p_id uuid, p_status text, p_notes text default null)
returns text language plpgsql security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant();
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_status not in ('open','in_progress','resolved','escalated','written_off') then raise exception 'BAD_STATUS'; end if;
  update public.open_items_register set
    status = p_status,
    resolution_notes = coalesce(nullif(p_notes, ''), resolution_notes),
    resolved_date = case when p_status in ('resolved','written_off') then current_date else null end,
    updated_at = now()
  where id = p_id and tenant_id = v_tenant;
  if not found then raise exception 'NOT_FOUND'; end if;
  return p_status;
end; $$;
revoke all on function public.forense_open_item_act(uuid, text, text) from public, anon;
grant execute on function public.forense_open_item_act(uuid, text, text) to authenticated;

-- 4) Lectura de partidas (base de la conciliacion). Candado del add-on (addon activo OR subsidiado por plataforma).
--    age_days calculado aqui (COALESCE(resolved_date, current_date) - opened_date).
create or replace function public.get_forense_open_items()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_active boolean;
  v_items jsonb;
  v_open_total numeric;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  select forense_addon_active into v_active from public.tenants where id = v_tenant;
  if not (coalesce(v_active, false) or public.is_platform_subsidized(v_tenant)) then
    return jsonb_build_object('state','locked');
  end if;
  select coalesce(jsonb_agg(x order by x.opened_date desc), '[]'::jsonb), coalesce(sum(x.amount) filter (where x.status not in ('resolved','written_off')), 0)
    into v_items, v_open_total
    from (
      select r.id, r.account_code, r.account_name, r.item_description, r.amount, r.status,
             to_char(r.opened_date, 'YYYY-MM-DD') as opened_date,
             to_char(r.expected_resolution_date, 'YYYY-MM-DD') as expected_resolution_date,
             r.resolution_notes, to_char(r.resolved_date, 'YYYY-MM-DD') as resolved_date,
             (coalesce(r.resolved_date, current_date) - r.opened_date) as age_days
        from public.open_items_register r where r.tenant_id = v_tenant
    ) x;
  return jsonb_build_object('state','ok', 'can_act', public.is_ceo_or_above(), 'items', v_items, 'open_total', v_open_total);
end; $$;
revoke all on function public.get_forense_open_items() from public, anon;
grant execute on function public.get_forense_open_items() to authenticated;

commit;
