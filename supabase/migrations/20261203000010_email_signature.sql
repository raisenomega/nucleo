-- R7a · Firma de correo por empleado (plataforma; todo tenant lo hereda).
-- Modelo híbrido: la PLANTILLA/identidad es por tenant (ya existe en tenants/settings) y el
-- DEPARTAMENTO sale del label del buzón; aquí solo guardamos los DATOS PERSONALES del empleado
-- (cargo, teléfono, redes) por (tenant_id, user_id). Aislamiento de tenant + RLS fail-safe.
begin;

create table if not exists public.email_signature_profile (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  title text,
  phone text,
  socials jsonb not null default '[]'::jsonb,   -- [{ "label": "...", "url": "..." }]
  updated_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);

alter table public.email_signature_profile enable row level security;
revoke all on public.email_signature_profile from anon, authenticated;
-- Acceso solo vía RPC security-definer (abajo). RLS activo sin policy = deny-all directo (fail-safe).

-- Empleado: lee su propia firma (para el formulario de Configuración).
create or replace function public.email_signature_get()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(
    (select to_jsonb(r) from (
       select title, phone, socials from public.email_signature_profile
       where tenant_id = public.current_tenant() and user_id = auth.uid()) r),
    jsonb_build_object('title', '', 'phone', '', 'socials', '[]'::jsonb));
$$;

-- Empleado: guarda SOLO su propia firma (upsert).
create or replace function public.email_signature_set(p_title text, p_phone text, p_socials jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  insert into public.email_signature_profile(tenant_id, user_id, title, phone, socials, updated_at)
    values (public.current_tenant(), auth.uid(),
      nullif(trim(coalesce(p_title, '')), ''), nullif(trim(coalesce(p_phone, '')), ''),
      coalesce(p_socials, '[]'::jsonb), now())
  on conflict (tenant_id, user_id) do update
    set title = excluded.title, phone = excluded.phone, socials = excluded.socials, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- Render: todos los valores resueltos para un buzón que el usuario PUEDE usar
-- (nombre del que envía + cargo/teléfono/redes propios + departamento del buzón + identidad del tenant).
create or replace function public.email_signature_context(p_mailbox uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _dep text; _memail text; _name text; _title text; _phone text; _socials jsonb;
        _cname text; _cphone text; _caddr text;
begin
  if not public.email_mailbox_can_use(p_mailbox) then return jsonb_build_object('ok', false); end if;
  select label, email into _dep, _memail from public.email_mailbox where id = p_mailbox;
  select coalesce(full_name, '') into _name from public.profiles where id = auth.uid();
  select title, phone, socials into _title, _phone, _socials from public.email_signature_profile
    where tenant_id = public.current_tenant() and user_id = auth.uid();
  select coalesce(display_name, legal_name), contact_phone,
         nullif(concat_ws(', ', fiscal_address, fiscal_city, fiscal_state), '')
    into _cname, _cphone, _caddr from public.tenants where id = public.current_tenant();
  return jsonb_build_object('ok', true,
    'name', coalesce(_name, ''), 'title', coalesce(_title, ''), 'phone', coalesce(_phone, ''),
    'socials', coalesce(_socials, '[]'::jsonb), 'department', coalesce(_dep, ''),
    'email', coalesce(_memail, ''), 'company', coalesce(_cname, ''),
    'company_phone', coalesce(_cphone, ''), 'address', coalesce(_caddr, ''));
end $$;

revoke all on function public.email_signature_get() from public, anon;
revoke all on function public.email_signature_set(text, text, jsonb) from public, anon;
revoke all on function public.email_signature_context(uuid) from public, anon;
grant execute on function public.email_signature_get() to authenticated;
grant execute on function public.email_signature_set(text, text, jsonb) to authenticated;
grant execute on function public.email_signature_context(uuid) to authenticated;

commit;
