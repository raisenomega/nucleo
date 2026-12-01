-- C1 · Buzones de correo por DEPARTAMENTO (Opción C). Varios buzones Google por tenant (ventas@, soporte@…),
-- asignados POR EMPLEADO. CEO/superadmin ven todos; los demás ven solo los asignados. Tokens en Vault
-- (mismo patrón que el conector: _vault_upsert + vault.decrypted_secrets). Nada de tokens al navegador.
begin;

create table if not exists public.email_mailbox (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  email text not null,
  label text,
  status text not null default 'pending',   -- pending | connected | needs_reauth
  state text,                                -- state OAuth temporal (se limpia al conectar)
  access_vault text,
  refresh_vault text,
  expires_at timestamptz,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, email)
);

create table if not exists public.email_mailbox_access (
  mailbox_id uuid not null references public.email_mailbox(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (mailbox_id, user_id)
);
create index if not exists email_mailbox_access_user_idx on public.email_mailbox_access(tenant_id, user_id);

alter table public.email_mailbox enable row level security;
alter table public.email_mailbox_access enable row level security;
revoke all on public.email_mailbox from anon, authenticated;
revoke all on public.email_mailbox_access from anon, authenticated;

-- CEO/admin crea un buzón (pending) + devuelve state para el OAuth.
create or replace function public.email_mailbox_create(p_email text, p_label text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare _id uuid; _st text := gen_random_uuid()::text; _t uuid := public.current_tenant();
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if coalesce(trim(p_email),'') = '' then raise exception 'email requerido'; end if;
  insert into public.email_mailbox(tenant_id, email, label, status, state)
    values (_t, lower(trim(p_email)), nullif(trim(coalesce(p_label,'')),''), 'pending', _st)
  on conflict (tenant_id, email) do update set state=_st, status='pending', updated_at=now()
  returning id into _id;
  return jsonb_build_object('mailbox_id', _id, 'state', _st);
end $$;

-- Edge (service_role): resuelve el state del callback.
create or replace function public.email_mailbox_pending(p_state text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare _id uuid; _t uuid;
begin
  select id, tenant_id into _id, _t from public.email_mailbox where state = p_state limit 1;
  if _id is null then return jsonb_build_object('found', false); end if;
  return jsonb_build_object('found', true, 'mailbox_id', _id, 'tenant_id', _t);
end $$;

-- Edge (service_role): guarda tokens en Vault y marca conectado.
create or replace function public.email_mailbox_connected(p_mailbox uuid, p_email text, p_access text, p_refresh text, p_expires timestamptz)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare _av text := 'mbx_'||p_mailbox||'_access'; _rv text := 'mbx_'||p_mailbox||'_refresh';
begin
  perform public._vault_upsert(_av, p_access);
  perform public._vault_upsert(_rv, p_refresh);
  update public.email_mailbox
    set email = coalesce(nullif(lower(trim(coalesce(p_email,''))),''), email),
        access_vault=_av, refresh_vault=_rv, expires_at=p_expires, status='connected', state=null, updated_at=now()
  where id = p_mailbox;
  return jsonb_build_object('ok', true);
end $$;

-- Edge (service_role): lee el refresh del Vault para refrescar/leer/enviar.
create or replace function public.email_mailbox_tokens(p_mailbox uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare _email text; _refresh text; _rv text := 'mbx_'||p_mailbox||'_refresh';
begin
  select email into _email from public.email_mailbox where id = p_mailbox and status = 'connected';
  if _email is null then return jsonb_build_object('found', false); end if;
  select decrypted_secret into _refresh from vault.decrypted_secrets where name = _rv;
  return jsonb_build_object('found', true, 'email', _email, 'refresh', coalesce(_refresh,''));
end $$;

-- App: buzones VISIBLES para quien llama (CEO/superadmin todos; resto solo los asignados). SIN tokens.
create or replace function public.email_mailbox_list()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'email', m.email, 'label', m.label, 'status', m.status) order by m.email), '[]'::jsonb)
  from public.email_mailbox m
  where m.tenant_id = public.current_tenant()
    and (public.is_ceo_or_above()
      or exists (select 1 from public.email_mailbox_access a where a.mailbox_id = m.id and a.user_id = auth.uid()));
$$;

-- App: ¿puede el usuario usar (leer/enviar desde) este buzón?
create or replace function public.email_mailbox_can_use(p_mailbox uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (
    select 1 from public.email_mailbox m
    where m.id = p_mailbox and m.tenant_id = public.current_tenant()
      and (public.is_ceo_or_above()
        or exists (select 1 from public.email_mailbox_access a where a.mailbox_id = m.id and a.user_id = auth.uid())));
$$;

-- CEO/admin: (re)asigna el conjunto de empleados que ven el buzón.
create or replace function public.email_mailbox_assign(p_mailbox uuid, p_user_ids uuid[])
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare _t uuid := public.current_tenant();
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if not exists (select 1 from public.email_mailbox where id = p_mailbox and tenant_id = _t) then
    raise exception 'buzón no encontrado'; end if;
  delete from public.email_mailbox_access where mailbox_id = p_mailbox;
  insert into public.email_mailbox_access(mailbox_id, tenant_id, user_id)
    select p_mailbox, _t, u from unnest(coalesce(p_user_ids, '{}'::uuid[])) u on conflict do nothing;
  return jsonb_build_object('ok', true, 'count', coalesce(array_length(p_user_ids, 1), 0));
end $$;

-- CEO/admin: borra el buzón (cascada a asignaciones).
create or replace function public.email_mailbox_delete(p_mailbox uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  delete from public.email_mailbox where id = p_mailbox and tenant_id = public.current_tenant();
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.email_mailbox_create(text, text) from public, anon;
revoke all on function public.email_mailbox_list() from public, anon;
revoke all on function public.email_mailbox_can_use(uuid) from public, anon;
revoke all on function public.email_mailbox_assign(uuid, uuid[]) from public, anon;
revoke all on function public.email_mailbox_delete(uuid) from public, anon;
grant execute on function public.email_mailbox_create(text, text) to authenticated;
grant execute on function public.email_mailbox_list() to authenticated;
grant execute on function public.email_mailbox_can_use(uuid) to authenticated;
grant execute on function public.email_mailbox_assign(uuid, uuid[]) to authenticated;
grant execute on function public.email_mailbox_delete(uuid) to authenticated;
revoke all on function public.email_mailbox_pending(text) from public, anon, authenticated;
revoke all on function public.email_mailbox_connected(uuid, text, text, text, timestamptz) from public, anon, authenticated;
revoke all on function public.email_mailbox_tokens(uuid) from public, anon, authenticated;
grant execute on function public.email_mailbox_pending(text) to service_role;
grant execute on function public.email_mailbox_connected(uuid, text, text, text, timestamptz) to service_role;
grant execute on function public.email_mailbox_tokens(uuid) to service_role;

commit;
