-- R7b-2 · Plantilla elegida por empleado (classic|modern) + avatar en el contexto de render.
-- El card lo arma el núcleo (esqueleto sin marca); aquí solo guardamos la elección y resolvemos los datos.
begin;

alter table public.email_signature_profile add column if not exists template text not null default 'classic';

-- Empleado: lee su propia firma (incluye la plantilla elegida).
create or replace function public.email_signature_get()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(
    (select to_jsonb(r) from (
       select title, phone, socials, template from public.email_signature_profile
       where tenant_id = public.current_tenant() and user_id = auth.uid()) r),
    jsonb_build_object('title', '', 'phone', '', 'socials', '[]'::jsonb, 'template', 'classic'));
$$;

-- Empleado: guarda SOLO su propia firma (upsert, con plantilla).
drop function if exists public.email_signature_set(text, text, jsonb);
create or replace function public.email_signature_set(p_title text, p_phone text, p_socials jsonb, p_template text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  insert into public.email_signature_profile(tenant_id, user_id, title, phone, socials, template, updated_at)
    values (public.current_tenant(), auth.uid(),
      nullif(trim(coalesce(p_title, '')), ''), nullif(trim(coalesce(p_phone, '')), ''),
      coalesce(p_socials, '[]'::jsonb),
      case when p_template in ('classic', 'modern') then p_template else 'classic' end, now())
  on conflict (tenant_id, user_id) do update
    set title = excluded.title, phone = excluded.phone, socials = excluded.socials,
        template = excluded.template, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- Render: valores resueltos para el buzón (ahora con avatar y plantilla).
create or replace function public.email_signature_context(p_mailbox uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _dep text; _memail text; _name text; _avatar text; _title text; _phone text; _socials jsonb;
        _tpl text; _cname text; _cphone text; _caddr text;
begin
  if not public.email_mailbox_can_use(p_mailbox) then return jsonb_build_object('ok', false); end if;
  select label, email into _dep, _memail from public.email_mailbox where id = p_mailbox;
  select coalesce(full_name, ''), avatar_url into _name, _avatar from public.profiles where id = auth.uid();
  select title, phone, socials, template into _title, _phone, _socials, _tpl
    from public.email_signature_profile where tenant_id = public.current_tenant() and user_id = auth.uid();
  select coalesce(display_name, legal_name), contact_phone,
         nullif(concat_ws(', ', fiscal_address, fiscal_city, fiscal_state), '')
    into _cname, _cphone, _caddr from public.tenants where id = public.current_tenant();
  return jsonb_build_object('ok', true,
    'name', coalesce(_name, ''), 'title', coalesce(_title, ''), 'phone', coalesce(_phone, ''),
    'socials', coalesce(_socials, '[]'::jsonb), 'department', coalesce(_dep, ''),
    'email', coalesce(_memail, ''), 'avatar', coalesce(_avatar, ''), 'template', coalesce(_tpl, 'classic'),
    'company', coalesce(_cname, ''), 'company_phone', coalesce(_cphone, ''), 'address', coalesce(_caddr, ''));
end $$;

revoke all on function public.email_signature_set(text, text, jsonb, text) from public, anon;
grant execute on function public.email_signature_set(text, text, jsonb, text) to authenticated;

commit;
