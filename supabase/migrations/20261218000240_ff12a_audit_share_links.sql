-- FF-12a.1 · Vista del auditor externo (backbone + gestion). Enlace anonimo con token hasheado sha256
-- (patron quote_approvals: gen_random_bytes(24) en claro UNA vez, persiste SOLO el sha256, expira 30 dias,
-- revocable). Alcance 'full' = paquete del mes + los 6 docs Capa 6 (lo resuelve la RPC _open de FF-12b).
-- Candado del add-on (forense_addon_active OR is_platform_subsidized). Gestionar = is_ceo_or_above.
-- La lectura anonima + captura de IP + bitacora llegan en FF-12b (forense_share_open). current_tenant().
-- Motor sellado NO se toca.
begin;

-- 1) Enlaces de auditor por tenant. period_month = mes del paquete (los 6 docs Capa 6 son estado actual).
create table if not exists public.audit_share_links (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  token_hash text not null,
  period_month date,
  scope text not null default 'full',
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.audit_share_links enable row level security;
drop policy if exists audit_share_links_select on public.audit_share_links;
create policy audit_share_links_select on public.audit_share_links
  for select to authenticated using (tenant_id = public.current_tenant());
revoke insert, update, delete on public.audit_share_links from anon, authenticated;
create index if not exists audit_share_links_tenant_idx on public.audit_share_links (tenant_id);
create index if not exists audit_share_links_hash_idx on public.audit_share_links (token_hash) where revoked_at is null;

-- 2) Bitacora de accesos del auditor externo (se puebla en FF-12b al abrir el enlace; aqui solo la tabla).
create table if not exists public.external_access_log (
  id uuid primary key default gen_random_uuid(),
  share_link_id uuid not null references public.audit_share_links(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  ip text,
  user_agent text,
  accessed_at timestamptz not null default now()
);
alter table public.external_access_log enable row level security;
drop policy if exists external_access_log_select on public.external_access_log;
create policy external_access_log_select on public.external_access_log
  for select to authenticated using (tenant_id = public.current_tenant());
revoke insert, update, delete on public.external_access_log from anon, authenticated;
create index if not exists external_access_log_link_idx on public.external_access_log (share_link_id);

-- 3) Crear un enlace. Gate is_ceo_or_above + add-on. Devuelve el token EN CLARO una sola vez; persiste el hash.
create or replace function public.forense_share_create(p_period_month date default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant(); v_token text; v_expires timestamptz; v_id uuid;
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if not exists (select 1 from public.tenants where id = v_tenant and forense_addon_active) then
    raise exception 'ADDON_INACTIVE'; end if;
  v_token := encode(extensions.gen_random_bytes(24), 'hex');
  v_expires := now() + interval '30 days';
  insert into public.audit_share_links (tenant_id, token_hash, period_month, scope, expires_at, created_by)
  values (v_tenant, encode(extensions.digest(v_token, 'sha256'), 'hex'), p_period_month, 'full', v_expires, auth.uid())
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'token', v_token, 'expires_at', v_expires);
end; $$;
revoke all on function public.forense_share_create(date) from public, anon;
grant execute on function public.forense_share_create(date) to authenticated;

-- 4) Listar los enlaces del tenant (candado add-on/subsidy). Nunca devuelve el token (solo existe su hash).
create or replace function public.get_forense_shares()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant(); v_active boolean; v_items jsonb;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  select forense_addon_active into v_active from public.tenants where id = v_tenant;
  if not (coalesce(v_active, false) or public.is_platform_subsidized(v_tenant)) then
    return jsonb_build_object('state','locked');
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', l.id, 'period_month', l.period_month, 'expires_at', l.expires_at,
    'revoked_at', l.revoked_at, 'created_at', l.created_at,
    'access_count', (select count(*) from public.external_access_log e where e.share_link_id = l.id)
  ) order by l.created_at desc), '[]'::jsonb)
    into v_items from public.audit_share_links l where l.tenant_id = v_tenant;
  return jsonb_build_object('state','ok', 'can_act', public.is_ceo_or_above(), 'items', v_items);
end; $$;
revoke all on function public.get_forense_shares() from public, anon;
grant execute on function public.get_forense_shares() to authenticated;

-- 5) Revocar un enlace (fail-safe: deja de resolver de inmediato). Gate is_ceo_or_above + propiedad del tenant.
create or replace function public.forense_share_revoke(p_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant();
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  update public.audit_share_links set revoked_at = now()
   where id = p_id and tenant_id = v_tenant and revoked_at is null;
  if not found then return 'noop'; end if;
  return 'revoked';
end; $$;
revoke all on function public.forense_share_revoke(uuid) from public, anon;
grant execute on function public.forense_share_revoke(uuid) to authenticated;

commit;
