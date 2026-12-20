-- FF-12b1.1 · Lectura ANONIMA del enlace de auditor externo + captura de IP + bitacora. Verifica el token
-- hasheado sha256 (fail-safe: not_found/revoked/expired), registra el acceso con IP (x-forwarded-for) en
-- external_access_log, y devuelve la marca del tenant + el paquete del mes (optimizer_runs.package, SIN gate
-- de entitlement: el dueno eligio compartirlo). Los 6 docs Capa 6 llegan en FF-12b2. SECURITY DEFINER + anon.
-- current_tenant() NO aplica (sin JWT); el tenant sale de la fila del token. Rate-limit _public_rate_hit.
-- Motor sellado NO se toca.
begin;

create or replace function public.forense_share_open(p_token text, p_client_ip text default null)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  _hash text; _l record; _t record; _ip text; _ua text; _hdr jsonb;
  _run public.optimizer_runs%rowtype; _pkg jsonb;
begin
  _hash := encode(digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if public._public_rate_hit(_hash) > 30 then return jsonb_build_object('status', 'rate_limited'); end if;
  select * into _l from public.audit_share_links where token_hash = _hash;
  if not found then return jsonb_build_object('status', 'not_found'); end if;
  if _l.revoked_at is not null then return jsonb_build_object('status', 'revoked'); end if;
  if _l.expires_at <= now() then return jsonb_build_object('status', 'expired'); end if;

  -- Captura de IP + user agent (el browser manda null; se leen de los headers del request).
  _hdr := nullif(current_setting('request.headers', true), '')::jsonb;
  _ip := coalesce(nullif(p_client_ip, ''), split_part(_hdr->>'x-forwarded-for', ',', 1));
  _ua := _hdr->>'user-agent';
  insert into public.external_access_log (share_link_id, tenant_id, ip, user_agent)
  values (_l.id, _l.tenant_id, nullif(_ip, ''), _ua);

  -- Marca del tenant (title/og/favicon viajan por host en el head SSR; esto es la marca in-page).
  select t.display_name, t.legal_name, t.contact_phone, th.primary_color, th.accent_color, th.logo_url
    into _t from public.tenants t
    left join public.tenant_themes th on th.tenant_id = t.id
    where t.id = _l.tenant_id;

  -- Paquete del mes (si el enlace fija un period_month con run ready). SIN gate de entitlement: el dueno
  -- eligio compartir este paquete (igual que get_optimizer_package desbloqueado, pero por decision del dueno).
  if _l.period_month is not null then
    select * into _run from public.optimizer_runs
      where tenant_id = _l.tenant_id and period_month = _l.period_month;
    if found and _run.status = 'ready' and _run.package is not null then
      _pkg := jsonb_build_object(
        'period', to_char(_run.period_month, 'YYYY-MM-DD'),
        'package', _run.package, 'provenance', _run.provenance,
        'generated_at', _run.updated_at);
    end if;
  end if;

  return jsonb_build_object(
    'status', 'ok', 'scope', _l.scope,
    'period', to_char(_l.period_month, 'YYYY-MM-DD'),
    'tenant', jsonb_build_object(
      'display_name', _t.display_name, 'legal_name', _t.legal_name, 'contact_phone', _t.contact_phone,
      'primary_color', coalesce(_t.primary_color, '#1a1a2e'),
      'accent_color', coalesce(_t.accent_color, '#4a4a6a'), 'logo_url', _t.logo_url),
    'pkg', _pkg);
end; $$;
revoke all on function public.forense_share_open(text, text) from public;
grant execute on function public.forense_share_open(text, text) to anon, authenticated;

commit;
