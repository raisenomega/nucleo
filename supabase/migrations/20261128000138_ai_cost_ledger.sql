-- Libro Mayor de tokens/dinero por tenant (superadmin). Mide el costo real de IA por tenant desde el
-- logging propio de Núcleo (agent_messages), computando el costo = tokens × precio del modelo (GAP-1:
-- el Edge graba cost_usd=0, así que NO se confía en esa columna). Cross-tenant READ sólo para superadmin.
-- NOTA GAP-2: los reportes (Informe de Junta/Mesa) aún no loguean en agent_messages → el libro los
-- subcuenta hasta que se arregle el logging de reportes.

begin;

-- Precios por modelo (USD por millón de tokens). Única fuente de verdad del costo del libro.
create table if not exists public.ai_model_prices (
  model               text primary key,
  input_per_mtok      numeric not null,
  output_per_mtok     numeric not null,
  cache_read_per_mtok numeric,
  updated_at          timestamptz not null default now()
);
insert into public.ai_model_prices(model, input_per_mtok, output_per_mtok, cache_read_per_mtok) values
  ('claude-haiku-5-5',  0.10,  0.50,  0.01),
  ('claude-sonnet-5-5', 2.00, 10.00,  0.10),
  ('claude-opus-5-5',   4.00, 20.00,  0.20)
on conflict (model) do update set
  input_per_mtok=excluded.input_per_mtok, output_per_mtok=excluded.output_per_mtok,
  cache_read_per_mtok=excluded.cache_read_per_mtok, updated_at=now();

-- Lo que el dueño le cobra a cada tenant (editable desde el modal; reservado aunque la feature de planes
-- no esté construida). Sólo superadmin escribe (vía RPC).
create table if not exists public.tenant_ai_billing (
  tenant_id          uuid primary key,
  plan_hub_monthly   numeric not null default 0,
  plan_calls_monthly numeric not null default 0,
  has_calls_plan     boolean not null default false,
  updated_at         timestamptz not null default now()
);
alter table public.tenant_ai_billing enable row level security;  -- sin policies: sólo RPC DEFINER

-- Lista por tenant (la grilla superadmin).
create or replace function public.get_ai_ledger_tenants(p_days int default 90)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _res jsonb;
begin
  if not public.is_superadmin() then return '[]'::jsonb; end if;
  with per_model as (
    select m.tenant_id, m.model,
      sum(coalesce(m.tokens_in,0)) ti, sum(coalesce(m.tokens_out,0)) too, count(*) calls
    from public.agent_messages m
    where m.role='assistant' and m.created_at > now() - make_interval(days => p_days)
    group by m.tenant_id, m.model
  ), costed as (
    select pm.tenant_id,
      pm.ti/1000000.0*coalesce(p.input_per_mtok,0) + pm.too/1000000.0*coalesce(p.output_per_mtok,0) as cost,
      (pm.ti + pm.too) as tokens, pm.calls
    from per_model pm left join public.ai_model_prices p on p.model = pm.model
  ), rolled as (
    select tenant_id, sum(cost) cost, sum(tokens) tokens, sum(calls) calls from costed group by tenant_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'tenant_id', t.id, 'name', coalesce(nullif(t.legal_name,''), t.display_name, '—'),
    'cost', round(r.cost,4), 'tokens', r.tokens, 'calls', r.calls,
    'sessions', (select count(*) from public.agent_sessions s
                   where s.tenant_id=t.id and s.last_active_at > now() - make_interval(days=>p_days))
  ) order by r.cost desc), '[]'::jsonb) into _res
  from rolled r join public.tenants t on t.id = r.tenant_id;
  return _res;
end $function$;

-- Detalle del modal para un tenant.
create or replace function public.get_ai_ledger_detail(p_tenant_id uuid, p_days int default 90)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _cost numeric; _cost30 numeric; _tokens bigint; _calls bigint; _sessions bigint;
        _daily jsonb; _by_agent jsonb; _by_model jsonb; _bill record; _income numeric; _margin numeric;
begin
  if not public.is_superadmin() then return jsonb_build_object('error','forbidden'); end if;
  -- costo total del rango + 30d (computado por modelo)
  select coalesce(sum(ti/1000000.0*coalesce(p.input_per_mtok,0)+too/1000000.0*coalesce(p.output_per_mtok,0)),0),
         coalesce(sum((ti+too)),0), coalesce(sum(calls),0)
    into _cost, _tokens, _calls
  from (select model, sum(coalesce(tokens_in,0)) ti, sum(coalesce(tokens_out,0)) too, count(*) calls
        from public.agent_messages where tenant_id=p_tenant_id and role='assistant'
          and created_at > now() - make_interval(days=>p_days) group by model) q
  left join public.ai_model_prices p on p.model=q.model;
  select coalesce(sum(ti/1000000.0*coalesce(p.input_per_mtok,0)+too/1000000.0*coalesce(p.output_per_mtok,0)),0)
    into _cost30
  from (select model, sum(coalesce(tokens_in,0)) ti, sum(coalesce(tokens_out,0)) too
        from public.agent_messages where tenant_id=p_tenant_id and role='assistant'
          and created_at > now() - interval '30 days' group by model) q
  left join public.ai_model_prices p on p.model=q.model;
  select count(*) into _sessions from public.agent_sessions
    where tenant_id=p_tenant_id and last_active_at > now() - make_interval(days=>p_days);
  -- serie diaria
  select coalesce(jsonb_agg(jsonb_build_object('date', d, 'cost', round(c,4)) order by d),'[]'::jsonb) into _daily
  from (select q.d, sum(q.ti/1000000.0*coalesce(p.input_per_mtok,0)+q.too/1000000.0*coalesce(p.output_per_mtok,0)) c
        from (select created_at::date d, model, sum(coalesce(tokens_in,0)) ti, sum(coalesce(tokens_out,0)) too
              from public.agent_messages where tenant_id=p_tenant_id and role='assistant'
                and created_at > now() - make_interval(days=>p_days) group by 1,2) q
        left join public.ai_model_prices p on p.model=q.model group by q.d) z;
  -- por agente (agent_code vive en la sesión)
  select coalesce(jsonb_agg(jsonb_build_object('agent', agent, 'cost', round(c,4), 'tokens', tk, 'calls', n)
           order by c desc),'[]'::jsonb) into _by_agent
  from (select coalesce(s.agent_code,'(sin agente)') agent,
          sum(m.ti/1000000.0*coalesce(p.input_per_mtok,0)+m.too/1000000.0*coalesce(p.output_per_mtok,0)) c,
          sum(m.ti+m.too) tk, sum(m.n) n
        from (select session_id, model, sum(coalesce(tokens_in,0)) ti, sum(coalesce(tokens_out,0)) too, count(*) n
              from public.agent_messages where tenant_id=p_tenant_id and role='assistant'
                and created_at > now() - make_interval(days=>p_days) group by 1,2) m
        left join public.agent_sessions s on s.id=m.session_id
        left join public.ai_model_prices p on p.model=m.model
        group by 1) z;
  -- por modelo
  select coalesce(jsonb_agg(jsonb_build_object('model', model, 'cost', round(c,4), 'tokens', tk, 'calls', n)
           order by c desc),'[]'::jsonb) into _by_model
  from (select q.model, sum(q.ti/1000000.0*coalesce(p.input_per_mtok,0)+q.too/1000000.0*coalesce(p.output_per_mtok,0)) c,
          sum(q.ti+q.too) tk, sum(q.n) n
        from (select model, sum(coalesce(tokens_in,0)) ti, sum(coalesce(tokens_out,0)) too, count(*) n
              from public.agent_messages where tenant_id=p_tenant_id and role='assistant'
                and created_at > now() - make_interval(days=>p_days) group by model) q
        left join public.ai_model_prices p on p.model=q.model group by q.model) z;
  select plan_hub_monthly, plan_calls_monthly, has_calls_plan into _bill
    from public.tenant_ai_billing where tenant_id=p_tenant_id;
  _income := coalesce(_bill.plan_hub_monthly,0) + case when coalesce(_bill.has_calls_plan,false) then coalesce(_bill.plan_calls_monthly,0) else 0 end;
  _margin := _income - _cost30;
  return jsonb_build_object(
    'days', p_days, 'cost', round(_cost,4), 'tokens', _tokens, 'calls', _calls, 'sessions', _sessions,
    'rate_per_day', round(_cost30/30.0,4), 'proj30', round(_cost30,2), 'proj60', round(_cost30*2,2), 'proj90', round(_cost30*3,2),
    'billing', jsonb_build_object('plan_hub_monthly', coalesce(_bill.plan_hub_monthly,0),
       'plan_calls_monthly', coalesce(_bill.plan_calls_monthly,0), 'has_calls_plan', coalesce(_bill.has_calls_plan,false),
       'income_monthly', round(_income,4), 'cost_monthly', round(_cost30,4), 'margin_monthly', round(_margin,4),
       'margin_pct', case when _income>0 then round(_margin/_income*100,1) else 0 end),
    'daily', _daily, 'by_agent', _by_agent, 'by_model', _by_model);
end $function$;

-- Guardar lo que se le cobra al tenant (superadmin).
create or replace function public.set_tenant_ai_billing(p_tenant_id uuid, p_hub numeric, p_calls numeric, p_has_calls boolean)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.tenant_ai_billing(tenant_id, plan_hub_monthly, plan_calls_monthly, has_calls_plan, updated_at)
    values(p_tenant_id, coalesce(p_hub,0), coalesce(p_calls,0), coalesce(p_has_calls,false), now())
  on conflict (tenant_id) do update set plan_hub_monthly=excluded.plan_hub_monthly,
    plan_calls_monthly=excluded.plan_calls_monthly, has_calls_plan=excluded.has_calls_plan, updated_at=now();
  return jsonb_build_object('saved', true);
end $function$;

revoke all on function public.get_ai_ledger_tenants(int) from public;
revoke all on function public.get_ai_ledger_detail(uuid, int) from public;
revoke all on function public.set_tenant_ai_billing(uuid, numeric, numeric, boolean) from public;
grant execute on function public.get_ai_ledger_tenants(int) to authenticated;
grant execute on function public.get_ai_ledger_detail(uuid, int) to authenticated;
grant execute on function public.set_tenant_ai_billing(uuid, numeric, numeric, boolean) to authenticated;

commit;
