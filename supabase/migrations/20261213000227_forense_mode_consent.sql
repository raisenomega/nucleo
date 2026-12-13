-- FF-2 · Modo forense + consentimiento sellado (Optimizer Fiscal Forense).
-- Tabla per-tenant (tenant_id + RLS). Escritura SOLO vía RPC definer gateado
-- (gl_enabled + forense_addon_active + CEO). Lectura por RPC definer. Espeja set_accounting_basis.

create table if not exists public.forensic_mode_settings (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  mode text not null default 'off' check (mode in ('off','conservative','aggressive')),
  accounting_method text not null default 'cash' check (accounting_method in ('cash','accrual')),
  acceptance_log jsonb not null default '[]'::jsonb,
  last_scan_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.forensic_mode_settings enable row level security;

drop policy if exists forensic_mode_tenant_select on public.forensic_mode_settings;
create policy forensic_mode_tenant_select on public.forensic_mode_settings
  for select using (tenant_id = public.current_tenant());

create or replace function public.set_forensic_mode(p_mode text, p_acceptance jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare _t uuid := public.current_tenant();
begin
  if _t is null then raise exception 'no tenant'; end if;
  if not public.is_ceo_or_above() then raise exception 'forbidden'; end if;
  if p_mode not in ('off','conservative','aggressive') then raise exception 'bad mode'; end if;
  if not exists (select 1 from public.tenants t
                 where t.id = _t and t.gl_enabled and t.forense_addon_active) then
    raise exception 'forensic add-on or GL not active';
  end if;
  insert into public.forensic_mode_settings as f (tenant_id, mode, accounting_method, acceptance_log, updated_at)
  values (_t, p_mode, (select accounting_basis from public.tenants where id = _t),
          jsonb_build_array(jsonb_build_object('at', now(), 'mode', p_mode, 'accept', p_acceptance)), now())
  on conflict (tenant_id) do update
    set mode = excluded.mode, accounting_method = excluded.accounting_method,
        acceptance_log = f.acceptance_log || excluded.acceptance_log, updated_at = now();
end; $$;

revoke all on function public.set_forensic_mode(text, jsonb) from public, anon;
grant execute on function public.set_forensic_mode(text, jsonb) to authenticated;

create or replace function public.get_forensic_mode()
returns public.forensic_mode_settings language sql security definer set search_path = public as $$
  select * from public.forensic_mode_settings where tenant_id = public.current_tenant();
$$;

revoke all on function public.get_forensic_mode() from public, anon;
grant execute on function public.get_forensic_mode() to authenticated;
