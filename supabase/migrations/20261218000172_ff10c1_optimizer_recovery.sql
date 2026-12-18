-- FF-10c.1 · Fee de performance 15% sobre recuperacion CONFIRMADA (dinero real, legal-first).
-- Flujo: (1) un humano (CEO/CPA) CONFIRMA el reintegro recibido -> fila optimizer_recovery status='confirmed',
-- fee 15% CONGELADO; (2) se cobra el fee via Checkout one-time de plataforma (rail FF-9, Stripe-desde-Postgres);
-- (3) el webhook marca 'charged'. NUNCA automatico: confirmar y cobrar son acciones is_ceo_or_above. El motor
-- sellado no se toca. Candado del addon: solo tenants con forense_addon_active.
begin;

-- 1) Ledger de recuperaciones.
create table if not exists public.optimizer_recovery (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  period_month date,
  source_code text,
  recovered_amount numeric not null check (recovered_amount > 0),
  fee_rate numeric not null default 0.15,
  fee_amount numeric not null check (fee_amount >= 0),
  note text,
  confirmed_by uuid references auth.users(id),
  confirmed_at timestamptz not null default now(),
  status text not null default 'confirmed' check (status in ('confirmed','charged','void')),
  stripe_session_id text,
  charged_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.optimizer_recovery enable row level security;
drop policy if exists optimizer_recovery_select on public.optimizer_recovery;
create policy optimizer_recovery_select on public.optimizer_recovery
  for select to authenticated using (tenant_id = public.current_tenant());
revoke insert, update, delete on public.optimizer_recovery from anon, authenticated;

-- 2) Confirmar una recuperacion (humano). Congela el fee. Gate is_ceo_or_above + addon activo.
create or replace function public.forense_confirm_recovery(
  p_recovered_amount numeric, p_period_month date default null,
  p_source_code text default null, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_fee numeric;
  v_id uuid;
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if not exists (select 1 from public.tenants where id = v_tenant and forense_addon_active) then
    raise exception 'ADDON_INACTIVE'; end if;
  if coalesce(p_recovered_amount, 0) <= 0 then raise exception 'BAD_AMOUNT'; end if;
  v_fee := round(p_recovered_amount * 0.15, 2);
  insert into public.optimizer_recovery
    (tenant_id, period_month, source_code, recovered_amount, fee_rate, fee_amount, note, confirmed_by)
  values (v_tenant, p_period_month, nullif(p_source_code, ''), p_recovered_amount, 0.15, v_fee,
          nullif(p_note, ''), auth.uid())
  returning id into v_id;
  insert into public.forensic_mode_audit_log (tenant_id, action, to_status, actor, note)
    values (v_tenant, 'confirm_recovery', 'confirmed', auth.uid(),
            'amount=' || p_recovered_amount::text || ' fee=' || v_fee::text);
  return jsonb_build_object('id', v_id, 'fee_amount', v_fee);
end; $$;
revoke all on function public.forense_confirm_recovery(numeric, date, text, text) from public, anon;
grant execute on function public.forense_confirm_recovery(numeric, date, text, text) to authenticated;

-- 3) Lectura del ledger (RLS ya filtra por tenant; DEFINER para exponer can_act + totales).
create or replace function public.get_forense_recovery()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_tenant uuid := public.current_tenant();
  v_items jsonb;
  v_pending numeric;
  v_charged numeric;
begin
  if v_tenant is null then return jsonb_build_object('state','none'); end if;
  select coalesce(jsonb_agg(to_jsonb(r) order by r.confirmed_at desc), '[]'::jsonb),
         coalesce(sum(r.fee_amount) filter (where r.status = 'confirmed'), 0),
         coalesce(sum(r.fee_amount) filter (where r.status = 'charged'), 0)
    into v_items, v_pending, v_charged
    from public.optimizer_recovery r where r.tenant_id = v_tenant;
  return jsonb_build_object('state','ok', 'can_act', public.is_ceo_or_above(),
    'items', v_items, 'fees_pending', v_pending, 'fees_charged', v_charged);
end; $$;
revoke all on function public.get_forense_recovery() from public, anon;
grant execute on function public.get_forense_recovery() to authenticated;

-- 4) Anular una recuperacion confirmada (solo si aun no cobrada). Gate is_ceo_or_above.
create or replace function public.forense_recovery_act(p_id uuid, p_action text)
returns text language plpgsql security definer set search_path = public as $$
declare v_tenant uuid := public.current_tenant(); v_row public.optimizer_recovery%rowtype;
begin
  if v_tenant is null then raise exception 'NO_TENANT'; end if;
  if not public.is_ceo_or_above() then raise exception 'NOT_AUTHORIZED'; end if;
  if p_action <> 'void' then raise exception 'BAD_ACTION'; end if;
  select * into v_row from public.optimizer_recovery where id = p_id and tenant_id = v_tenant for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if v_row.status = 'charged' then raise exception 'ALREADY_CHARGED'; end if;
  update public.optimizer_recovery set status = 'void', updated_at = now() where id = p_id;
  insert into public.forensic_mode_audit_log (tenant_id, action, from_status, to_status, actor)
    values (v_tenant, 'void_recovery', v_row.status, 'void', auth.uid());
  return 'void';
end; $$;
revoke all on function public.forense_recovery_act(uuid, text) from public, anon;
grant execute on function public.forense_recovery_act(uuid, text) to authenticated;

-- 5) Cobro del fee via Checkout one-time de plataforma (Stripe-desde-Postgres, molde platform_forense_checkout).
create or replace function public.platform_recovery_fee_checkout(p_recovery_id uuid, p_return_origin text)
 returns jsonb language plpgsql security definer set search_path to 'public','vault','extensions'
as $fn$
declare _tid uuid := public.current_tenant(); _rec public.optimizer_recovery%rowtype;
  _cents bigint; _sk_name text; _sk text; _st int; _resp text; _body text; _origin text;
begin
  if not public.is_ceo_or_above() then raise exception 'No autorizado' using errcode='42501'; end if;
  if _tid is null then return jsonb_build_object('error','no_tenant'); end if;
  select * into _rec from public.optimizer_recovery where id = p_recovery_id and tenant_id = _tid;
  if not found then return jsonb_build_object('error','not_found'); end if;
  if _rec.status <> 'confirmed' then return jsonb_build_object('error','not_chargeable'); end if;
  if _rec.fee_amount <= 0 then return jsonb_build_object('error','zero_fee'); end if;
  _cents := round(_rec.fee_amount*100)::bigint;
  select stripe_secret_vault_name into _sk_name from public.platform_stripe_config where id = 1 and stripe_enabled;
  if _sk_name is null then return jsonb_build_object('error','platform_stripe_not_enabled'); end if;
  select decrypted_secret into _sk from vault.decrypted_secrets where name = _sk_name limit 1;
  if _sk is null then return jsonb_build_object('error','no_secret'); end if;
  _origin := regexp_replace(coalesce(nullif(p_return_origin,''), 'https://app.nucleoraisen.com'), '/+$', '');
  _body := 'mode=payment&managed_payments[enabled]=false&invoice_creation[enabled]=true'
    ||'&line_items[0][quantity]=1&line_items[0][price_data][currency]=usd'
    ||'&line_items[0][price_data][unit_amount]='||_cents
    ||'&line_items[0][price_data][product_data][name]='||public._urlencode('Optimizer Fiscal Forense - Fee de recuperacion (15%)')
    ||'&metadata[tenant_id]='||_tid::text
    ||'&metadata[code]=forense_fee'
    ||'&metadata[recovery_id]='||p_recovery_id::text
    ||'&success_url='||public._urlencode(_origin||'/forense?checkout=success')
    ||'&cancel_url='||public._urlencode(_origin||'/forense');
  begin
    perform http_set_curlopt('CURLOPT_TIMEOUT_MS', '9000');
    select status, content into _st, _resp from http(('POST', 'https://api.stripe.com/v1/checkout/sessions',
      array[http_header('Authorization', 'Bearer '||_sk)], 'application/x-www-form-urlencoded', _body)::http_request);
  exception when others then return jsonb_build_object('error','stripe_unreachable','detail',sqlerrm); end;
  if _st = 200 then return jsonb_build_object('checkout_url', (_resp::jsonb)->>'url');
  else return jsonb_build_object('error','stripe_rejected','detail',coalesce((_resp::jsonb)->'error'->>'message','HTTP '||coalesce(_st,0)::text)); end if;
end $fn$;
revoke all on function public.platform_recovery_fee_checkout(uuid, text) from public, anon;
grant execute on function public.platform_recovery_fee_checkout(uuid, text) to authenticated;

-- 6) Webhook: recrear process_platform_checkout preservando TODO lo de FF-9 + rama del fee (recovery_id).
create or replace function public.process_platform_checkout(p_tenant_id uuid, p_session jsonb)
 returns void language plpgsql security definer set search_path to 'public'
as $fn$
declare _code text; _cust text; _sub text; _price text; _months text; _rec text;
begin
  if p_tenant_id is null then raise exception 'tenant_id nulo en process_platform_checkout'; end if;
  _code := p_session->'metadata'->>'code';
  if _code is null or _code = '' then raise exception 'code ausente en metadata de la sesión'; end if;
  _cust := nullif(p_session->>'customer','');
  _sub  := nullif(p_session->>'subscription','');

  if _code in ('plan_starter','plan_pro','plan_enterprise') then
    select stripe_price_id into _price from public.platform_plans where plan_base = _code and active;
    insert into public.tenant_subscription
      (tenant_id, plan_base, status, stripe_customer_id, stripe_subscription_id, stripe_price_id, updated_at)
    values (p_tenant_id, _code, 'active', _cust, _sub, _price, now())
    on conflict (tenant_id) do update set
      plan_base              = excluded.plan_base,
      status                 = 'active',
      stripe_customer_id     = coalesce(excluded.stripe_customer_id, tenant_subscription.stripe_customer_id),
      stripe_subscription_id = coalesce(excluded.stripe_subscription_id, tenant_subscription.stripe_subscription_id),
      stripe_price_id        = excluded.stripe_price_id,
      updated_at             = now();
  elsif _code = 'forense' then
    update public.tenants set forense_addon_active = true where id = p_tenant_id;
  else
    -- pack_21 / email_* / forense_catchup / forense_fee: sin activación de flag aquí. No-op (NO fallar).
    null;
  end if;

  -- Catch-up (regla dura §1-bis): desbloquea los meses anteriores realmente pagados.
  _months := p_session->'metadata'->>'forense_months';
  if _months is not null and _months <> '' then
    perform public.process_optimizer_month_unlock(p_tenant_id, string_to_array(_months, ','));
  end if;

  -- FF-10c: fee de recuperacion pagado -> marcar la fila 'charged' (idempotente por status).
  _rec := p_session->'metadata'->>'recovery_id';
  if _rec is not null and _rec <> '' then
    update public.optimizer_recovery
      set status = 'charged', stripe_session_id = nullif(p_session->>'id',''), charged_at = now(), updated_at = now()
      where id = _rec::uuid and tenant_id = p_tenant_id and status = 'confirmed';
  end if;
end $fn$;
revoke all on function public.process_platform_checkout(uuid, jsonb) from public, anon, authenticated;

commit;
