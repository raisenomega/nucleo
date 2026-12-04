-- R7c-1 · Habilita la 3ª plantilla de firma ('dynamic') en el set del empleado.
begin;

create or replace function public.email_signature_set(p_title text, p_phone text, p_socials jsonb, p_template text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  insert into public.email_signature_profile(tenant_id, user_id, title, phone, socials, template, updated_at)
    values (public.current_tenant(), auth.uid(),
      nullif(trim(coalesce(p_title, '')), ''), nullif(trim(coalesce(p_phone, '')), ''),
      coalesce(p_socials, '[]'::jsonb),
      case when p_template in ('classic', 'modern', 'dynamic') then p_template else 'classic' end, now())
  on conflict (tenant_id, user_id) do update
    set title = excluded.title, phone = excluded.phone, socials = excluded.socials,
        template = excluded.template, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

commit;
