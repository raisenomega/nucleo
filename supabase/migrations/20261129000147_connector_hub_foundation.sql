-- CONNECTOR HUB · R1 fundación. El hub = la sección de Config (Stripe + Agentes IA·Claude) renombrada a
-- "Conectores"; Stripe y Anthropic YA son los 2 primeros conectores. Catálogo global + entitlement por-tenant
-- (patrón agent_entitlements). Credenciales siguen en Vault (BYOK/Stripe) — acá solo registro + gating.

begin;

create table if not exists public.connector_catalog (
  key text primary key,
  name text not null,
  category text not null,
  status text not null default 'soon' check (status in ('built','beta','soon')),
  icon text,
  sort int not null default 100,
  updated_at timestamptz not null default now()
);
alter table public.connector_catalog enable row level security; -- sin policy directa: se lee via RPC definer

insert into public.connector_catalog(key, name, category, status, icon, sort) values
  ('stripe','Stripe','payments','built','credit-card',10),
  ('anthropic','Agentes IA · Claude','ai','built','bot',20),
  ('quickbooks','QuickBooks Online','accounting','soon','book-open',30),
  ('zoho','Zoho Books','accounting','soon','book-open',40),
  ('odoo','Odoo','accounting','soon','book-open',50),
  ('xero','Xero','accounting','soon','book-open',60)
on conflict (key) do update set name=excluded.name, category=excluded.category,
  status=excluded.status, icon=excluded.icon, sort=excluded.sort, updated_at=now();

create table if not exists public.connector_entitlements (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  connector_key text not null references public.connector_catalog(key) on delete cascade,
  active boolean not null default false,
  activated_by uuid,
  updated_at timestamptz not null default now(),
  primary key (tenant_id, connector_key)
);
alter table public.connector_entitlements enable row level security;
drop policy if exists ce_read_own on public.connector_entitlements;
create policy ce_read_own on public.connector_entitlements for select using (tenant_id = public.current_tenant());

-- Catálogo + estado del tenant en un read (para la UI "Conectores").
create or replace function public.get_connector_catalog()
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select coalesce(jsonb_agg(jsonb_build_object(
    'key', c.key, 'name', c.name, 'category', c.category, 'status', c.status,
    'icon', c.icon, 'active', coalesce(e.active, false)
  ) order by c.sort), '[]'::jsonb)
  from public.connector_catalog c
  left join public.connector_entitlements e
    on e.connector_key = c.key and e.tenant_id = public.current_tenant();
$function$;
revoke all on function public.get_connector_catalog() from public, anon;
grant execute on function public.get_connector_catalog() to authenticated;

-- Superadmin: activar/desactivar un conector para un tenant (por SKU).
create or replace function public.set_connector_entitlement(p_tenant_id uuid, p_key text, p_active boolean)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.connector_entitlements(tenant_id, connector_key, active, activated_by, updated_at)
    values(p_tenant_id, p_key, coalesce(p_active,false), auth.uid(), now())
  on conflict (tenant_id, connector_key) do update set active=excluded.active, activated_by=auth.uid(), updated_at=now();
  return jsonb_build_object('saved', true, 'key', p_key, 'active', coalesce(p_active,false));
end $function$;
revoke all on function public.set_connector_entitlement(uuid, text, boolean) from public;
grant execute on function public.set_connector_entitlement(uuid, text, boolean) to authenticated;

commit;
