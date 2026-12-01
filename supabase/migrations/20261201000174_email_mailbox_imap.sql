-- C2 híbrido · soporte IMAP/SMTP en email_mailbox (buzones no-Google: Hostinger, cPanel, Outlook…).
-- provider='google' (OAuth, ya existe) | 'imap' (credenciales directas, guardadas en Vault). Mismo modelo/asignación.
begin;

alter table public.email_mailbox add column if not exists provider text not null default 'google';
alter table public.email_mailbox add column if not exists imap_host text;
alter table public.email_mailbox add column if not exists imap_port int;
alter table public.email_mailbox add column if not exists smtp_host text;
alter table public.email_mailbox add column if not exists smtp_port int;

-- email_mailbox_list ahora incluye provider (para que el panel muestre IMAP vs Google).
create or replace function public.email_mailbox_list()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'email', m.email, 'label', m.label, 'status', m.status, 'provider', m.provider) order by m.email), '[]'::jsonb)
  from public.email_mailbox m
  where m.tenant_id = public.current_tenant()
    and (public.is_ceo_or_above()
      or exists (select 1 from public.email_mailbox_access a where a.mailbox_id = m.id and a.user_id = auth.uid()));
$$;

-- Conectar un buzón IMAP/SMTP SIN OAuth: guarda la contraseña en Vault + hosts. CEO/admin.
create or replace function public.email_mailbox_connect_imap(p_email text, p_label text, p_password text, p_imap_host text, p_smtp_host text, p_imap_port int default 993, p_smtp_port int default 465)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare _id uuid; _t uuid := public.current_tenant();
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if coalesce(trim(p_email),'') = '' or coalesce(trim(p_password),'') = '' then raise exception 'faltan datos'; end if;
  insert into public.email_mailbox(tenant_id, email, label, status, provider, imap_host, imap_port, smtp_host, smtp_port)
    values (_t, lower(trim(p_email)), nullif(trim(coalesce(p_label,'')),''), 'connected', 'imap', p_imap_host, coalesce(p_imap_port,993), p_smtp_host, coalesce(p_smtp_port,465))
  on conflict (tenant_id, email) do update set
    label = coalesce(nullif(trim(coalesce(p_label,'')),''), email_mailbox.label), status='connected', provider='imap',
    imap_host=excluded.imap_host, imap_port=excluded.imap_port, smtp_host=excluded.smtp_host, smtp_port=excluded.smtp_port, updated_at=now()
  returning id into _id;
  perform public._vault_upsert('mbx_'||_id||'_pass', p_password);
  return jsonb_build_object('ok', true, 'mailbox_id', _id);
end $$;

-- Edge (service_role): credenciales IMAP/SMTP para leer/enviar.
create or replace function public.email_mailbox_imap_creds(p_mailbox uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare _email text; _ih text; _ip int; _sh text; _sp int; _pass text;
begin
  select email, imap_host, imap_port, smtp_host, smtp_port into _email, _ih, _ip, _sh, _sp
    from public.email_mailbox where id = p_mailbox and provider='imap' and status='connected';
  if not found then return jsonb_build_object('found', false); end if;
  select decrypted_secret into _pass from vault.decrypted_secrets where name = 'mbx_'||p_mailbox||'_pass';
  return jsonb_build_object('found', true, 'email', _email, 'password', coalesce(_pass,''),
    'imap_host', _ih, 'imap_port', _ip, 'smtp_host', _sh, 'smtp_port', _sp);
end $$;

revoke all on function public.email_mailbox_connect_imap(text, text, text, text, text, int, int) from public, anon;
grant execute on function public.email_mailbox_connect_imap(text, text, text, text, text, int, int) to authenticated;
revoke all on function public.email_mailbox_imap_creds(uuid) from public, anon, authenticated;
grant execute on function public.email_mailbox_imap_creds(uuid) to service_role;

commit;
