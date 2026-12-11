-- FEATURE · Agente Web — Gap 3: tope diario de auto-envíos por tenant (anti relay de spam/phishing).
-- En modo autónomo el agente manda email branded (Resend del tenant) al email que teclea el visitante.
-- Tope configurable por el tenant en la pestaña Habilidades (20/50/100/250/500). Al tocarlo: NO envía y la
-- cotización queda en bandeja (fail-safe). Enforcement en _public_send_quote (único choke point del auto-envío).

-- (1) Config: tope diario (default 20, valores cerrados).
alter table public.web_agent_config
  add column if not exists autonomy_daily_cap int not null default 20
    check (autonomy_daily_cap in (20,50,100,250,500));

-- (2) Contador por tenant/día (invariante: tenant_id + RLS). Escrito por el definer _public_send_quote.
create table if not exists public.web_agent_autonomy_sends (
  tenant_id uuid not null references public.tenants(id) on delete cascade default current_tenant(),
  day       date not null default current_date,
  count     int  not null default 0,
  primary key (tenant_id, day)
);
alter table public.web_agent_autonomy_sends enable row level security;
drop policy if exists waas_read on public.web_agent_autonomy_sends;
create policy waas_read on public.web_agent_autonomy_sends for select
  using (tenant_id = current_tenant());  -- lectura propia; escritura solo vía RPC definer (sin policy write)

-- (3) RPC para fijar el tope desde Habilidades (gate support:edit; clamp a valores cerrados).
create or replace function public.set_web_agent_send_cap(p_cap int)
 returns void language plpgsql security definer set search_path = public as $fn$
declare _cap int := case when p_cap in (20,50,100,250,500) then p_cap else 20 end;
begin
  if not public.can_access_module('support','edit') then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.web_agent_config (tenant_id, autonomy_daily_cap, updated_at, updated_by)
    values (current_tenant(), _cap, now(), auth.uid())
  on conflict (tenant_id) do update set autonomy_daily_cap = excluded.autonomy_daily_cap,
    updated_at = now(), updated_by = auth.uid();
end $fn$;
grant execute on function public.set_web_agent_send_cap(int) to authenticated;

-- (4) Enforcement: _public_send_quote chequea el tope ANTES de acuñar token/marcar enviada, y cuenta el envío.
create or replace function public._public_send_quote(_tenant_id uuid, _quote_id uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $fn$
declare _q record; _name text; _key text; _token text; _expires timestamptz; _site text;
        _approval text; _subject text; _html text; _status int; _cap int; _sent_today int; _cid uuid := gen_random_uuid();
begin
  if _tenant_id is null then return jsonb_build_object('status','error','code','no_tenant'); end if;
  select id, status, client_name, client_email, quote_number into _q
    from public.quotes where id = _quote_id and tenant_id = _tenant_id;
  if not found then return jsonb_build_object('status','error','code','not_found'); end if;
  if _q.status not in ('draft','sent','viewed') then return jsonb_build_object('status','error','code','bad_status'); end if;
  if coalesce(_q.client_email,'') = '' then return jsonb_build_object('status','error','code','no_email'); end if;

  -- Gap 3: tope diario por tenant. Al tocarlo: no envía, la cotización queda en bandeja (draft).
  select coalesce(autonomy_daily_cap, 20) into _cap from public.web_agent_config where tenant_id = _tenant_id;
  select coalesce(count, 0) into _sent_today from public.web_agent_autonomy_sends
    where tenant_id = _tenant_id and day = current_date;
  if coalesce(_sent_today, 0) >= coalesce(_cap, 20) then
    return jsonb_build_object('status','capped','code','daily_cap');
  end if;

  update public.quote_approvals set expires_at = now()
   where quote_id = _quote_id and response is null and expires_at > now();
  _token := encode(extensions.gen_random_bytes(24), 'hex');
  _expires := now() + interval '30 days';
  insert into public.quote_approvals(quote_id, tenant_id, token_hash, expires_at)
    values (_quote_id, _tenant_id, encode(extensions.digest(_token,'sha256'),'hex'), _expires);
  select 'https://' || coalesce(nullif(trim(t.primary_domain),''), 'nucleo-blush.vercel.app')
    into _site from public.tenants t where t.id = _tenant_id;
  _approval := _site || '/aprobar/' || _token;

  update public.quotes
     set status = case when status = 'draft' then 'sent' else status end,
         sent_at = now(), sent_channels = array['email']
   where id = _quote_id;

  select coalesce(nullif(trim(t.display_name),''), t.legal_name, 'NÚCLEO') into _name
    from public.tenants t where t.id = _tenant_id;
  select decrypted_secret into _key from vault.decrypted_secrets where name = 'resend_api_key';
  if _key is null then
    raise warning '_public_send_quote [%] falta resend_api_key quote=%', _cid, _quote_id;
    return jsonb_build_object('status','ok','approval_url',_approval,'email','no_key'); end if;
  _subject := _name || ' — Cotización ' || coalesce(_q.quote_number,'');
  _html := public._quote_email_html(_quote_id, _token, '');
  -- Cuenta el auto-envío (solo cuando realmente se dispara el correo vía Resend).
  insert into public.web_agent_autonomy_sends(tenant_id, day, count) values (_tenant_id, current_date, 1)
    on conflict (tenant_id, day) do update set count = web_agent_autonomy_sends.count + 1;
  perform http_set_curlopt('CURLOPT_TIMEOUT_MS','5000');
  select status into _status from http(('POST','https://api.resend.com/emails',
    array[http_header('Authorization','Bearer '||_key)], 'application/json',
    jsonb_build_object('from', _name || ' <noreply@raisen.agency>',
      'to', _q.client_email, 'subject', _subject, 'html', _html)::text)::http_request);
  return jsonb_build_object('status','ok','approval_url',_approval,
    'email', case when _status between 200 and 299 then 'sent' else 'failed' end);
exception when others then
  raise warning '_public_send_quote [%] sqlstate=% msg=% quote=%', _cid, sqlstate, sqlerrm, _quote_id;
  return jsonb_build_object('status','error','code','exception');
end $fn$;
revoke all on function public._public_send_quote(uuid, uuid) from public, anon, authenticated;
grant execute on function public._public_send_quote(uuid, uuid) to service_role;
