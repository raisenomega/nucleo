-- /planes · "Mi suscripción": suscripción del tenant a la plataforma núcleo (plan base + estado + pack).
-- NO confundir con la facturación del ERP (tenant→SUS clientes). tenant_id + RLS (cada tenant ve lo suyo;
-- superadmin todo). Escritura por RPC superadmin (admin_set_subscription) hasta que Stripe lo haga solo;
-- lectura tenant por RPC get_my_subscription (defaults honestos si no hay fila).

create table if not exists public.tenant_subscription (
  tenant_id  uuid primary key references public.tenants(id) on delete cascade,
  plan_base  text check (plan_base in ('plan_starter','plan_pro','plan_enterprise')),
  status     text not null default 'active' check (status in ('active','paused','disabled')),
  pack_code  text check (pack_code in ('pack_essentials','pack_professional','pack_enterprise')),
  updated_at timestamptz not null default now()
);
alter table public.tenant_subscription enable row level security;
drop policy if exists tenant_subscription_tenant_read on public.tenant_subscription;
create policy tenant_subscription_tenant_read on public.tenant_subscription
  for select using (tenant_id = public.current_tenant() or public.is_superadmin());
drop policy if exists tenant_subscription_superadmin_all on public.tenant_subscription;
create policy tenant_subscription_superadmin_all on public.tenant_subscription
  for all using (public.is_superadmin()) with check (public.is_superadmin());

create or replace function public.get_my_subscription()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _r record;
begin
  if _t is null then return jsonb_build_object('plan_base', null, 'status', 'active', 'pack_code', null); end if;
  select plan_base, status, pack_code into _r from public.tenant_subscription where tenant_id = _t;
  if not found then return jsonb_build_object('plan_base', null, 'status', 'active', 'pack_code', null); end if;
  return jsonb_build_object('plan_base', _r.plan_base, 'status', _r.status, 'pack_code', _r.pack_code);
end $function$;
grant execute on function public.get_my_subscription() to authenticated;

create or replace function public.admin_set_subscription(p_tenant_id uuid, p_plan_base text, p_status text, p_pack_code text)
 returns void language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  insert into public.tenant_subscription (tenant_id, plan_base, status, pack_code, updated_at)
  values (p_tenant_id, nullif(p_plan_base,''), coalesce(nullif(p_status,''),'active'), nullif(p_pack_code,''), now())
  on conflict (tenant_id) do update set plan_base = excluded.plan_base, status = excluded.status,
    pack_code = excluded.pack_code, updated_at = now();
end $function$;
grant execute on function public.admin_set_subscription(uuid, text, text, text) to authenticated;
