-- Libro Mayor EXPANDIDO: las RPCs pasan a leer de ai_usage_log (ya trae cost_usd computado por llamada),
-- con desglose por TIPO de tarea y por AGENTE (con precio → rentabilidad), plan del tenant, y drill-down
-- por tarea (fecha/hora/tipo/estado). + backfill del histórico de chat desde agent_messages SIN doble-conteo
-- (corte = primera fila de ai_usage_log; si está vacía, todo el histórico).

begin;

-- Backfill único: chat histórico (pre-logging) → ai_usage_log. Evita doble-conteo con el corte temporal.
insert into public.ai_usage_log (tenant_id, agent_code, task_type, model, tokens_in, tokens_out, cost_usd, status, created_at)
select m.tenant_id, s.agent_code, 'chat', m.model, coalesce(m.tokens_in,0), coalesce(m.tokens_out,0),
       coalesce(m.tokens_in,0)/1000000.0*coalesce(p.input_per_mtok,0) + coalesce(m.tokens_out,0)/1000000.0*coalesce(p.output_per_mtok,0),
       'ok', m.created_at
from public.agent_messages m
left join public.agent_sessions s on s.id = m.session_id
left join public.ai_model_prices p on p.model = m.model
where m.role = 'assistant'
  and m.created_at < (select coalesce(min(created_at), now()) from public.ai_usage_log);

create or replace function public.get_ai_ledger_tenants(p_days int default 90)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _res jsonb;
begin
  if not public.is_superadmin() then return '[]'::jsonb; end if;
  with u as (
    select tenant_id, sum(cost_usd) cost, sum(tokens_in+tokens_out) tokens, count(*) calls
    from public.ai_usage_log where created_at > now() - make_interval(days => p_days) group by tenant_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'tenant_id', t.id, 'name', coalesce(nullif(t.legal_name,''), t.display_name, '—'),
    'cost', round(u.cost,4), 'tokens', u.tokens, 'calls', u.calls,
    'sessions', (select count(*) from public.agent_sessions s
                   where s.tenant_id=t.id and s.last_active_at > now() - make_interval(days=>p_days))
  ) order by u.cost desc), '[]'::jsonb) into _res
  from u join public.tenants t on t.id = u.tenant_id;
  return _res;
end $function$;

create or replace function public.get_ai_ledger_detail(p_tenant_id uuid, p_days int default 90)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _cost numeric; _cost30 numeric; _tokens bigint; _calls bigint; _sessions bigint;
        _daily jsonb; _by_task jsonb; _by_agent jsonb; _by_model jsonb; _bill record; _income numeric; _margin numeric;
begin
  if not public.is_superadmin() then return jsonb_build_object('error','forbidden'); end if;
  select coalesce(sum(cost_usd),0), coalesce(sum(tokens_in+tokens_out),0), coalesce(count(*),0)
    into _cost, _tokens, _calls
  from public.ai_usage_log where tenant_id=p_tenant_id and created_at > now() - make_interval(days=>p_days);
  select coalesce(sum(cost_usd),0) into _cost30
  from public.ai_usage_log where tenant_id=p_tenant_id and created_at > now() - interval '30 days';
  select count(*) into _sessions from public.agent_sessions
    where tenant_id=p_tenant_id and last_active_at > now() - make_interval(days=>p_days);
  select coalesce(jsonb_agg(jsonb_build_object('date', d, 'cost', round(c,4)) order by d),'[]'::jsonb) into _daily
  from (select created_at::date d, sum(cost_usd) c from public.ai_usage_log
        where tenant_id=p_tenant_id and created_at > now() - make_interval(days=>p_days) group by 1) z;
  select coalesce(jsonb_agg(jsonb_build_object('task', task_type, 'cost', round(c,4), 'tokens', tk, 'calls', n,
           'failed', nf, 'partial', np) order by c desc),'[]'::jsonb) into _by_task
  from (select task_type, sum(cost_usd) c, sum(tokens_in+tokens_out) tk, count(*) n,
          count(*) filter (where status='failed') nf, count(*) filter (where status='partial') np
        from public.ai_usage_log where tenant_id=p_tenant_id and created_at > now() - make_interval(days=>p_days)
        group by task_type) z;
  select coalesce(jsonb_agg(jsonb_build_object('agent', agent, 'cost', round(c,4), 'tokens', tk, 'calls', n,
           'price', coalesce(pr.monthly_price,0), 'margin', round(coalesce(pr.monthly_price,0) - c30,4)) order by c desc),'[]'::jsonb) into _by_agent
  from (select coalesce(agent_code,'(sin agente)') agent, sum(cost_usd) c, sum(tokens_in+tokens_out) tk, count(*) n,
          sum(cost_usd) filter (where created_at > now() - interval '30 days') c30
        from public.ai_usage_log where tenant_id=p_tenant_id and created_at > now() - make_interval(days=>p_days)
        group by agent_code) q
  left join public.agent_pricing pr on pr.agent_code = q.agent;
  select coalesce(jsonb_agg(jsonb_build_object('model', model, 'cost', round(c,4), 'tokens', tk, 'calls', n) order by c desc),'[]'::jsonb) into _by_model
  from (select model, sum(cost_usd) c, sum(tokens_in+tokens_out) tk, count(*) n
        from public.ai_usage_log where tenant_id=p_tenant_id and created_at > now() - make_interval(days=>p_days)
        group by model) z;
  select plan_hub_monthly, plan_calls_monthly, has_calls_plan, plan_name into _bill
    from public.tenant_ai_billing where tenant_id=p_tenant_id;
  _income := coalesce(_bill.plan_hub_monthly,0) + case when coalesce(_bill.has_calls_plan,false) then coalesce(_bill.plan_calls_monthly,0) else 0 end;
  _margin := _income - _cost30;
  return jsonb_build_object(
    'days', p_days, 'cost', round(_cost,4), 'tokens', _tokens, 'calls', _calls, 'sessions', _sessions,
    'rate_per_day', round(_cost30/30.0,4), 'proj30', round(_cost30,2), 'proj60', round(_cost30*2,2), 'proj90', round(_cost30*3,2),
    'billing', jsonb_build_object('plan_name', coalesce(_bill.plan_name,''), 'plan_hub_monthly', coalesce(_bill.plan_hub_monthly,0),
       'plan_calls_monthly', coalesce(_bill.plan_calls_monthly,0), 'has_calls_plan', coalesce(_bill.has_calls_plan,false),
       'income_monthly', round(_income,4), 'cost_monthly', round(_cost30,4), 'margin_monthly', round(_margin,4),
       'margin_pct', case when _income>0 then round(_margin/_income*100,1) else 0 end),
    'daily', _daily, 'by_task', _by_task, 'by_agent', _by_agent, 'by_model', _by_model);
end $function$;

-- Drill-down: tareas recientes de un agente en un tenant (fecha/hora/tipo/estado/tokens/costo).
create or replace function public.get_ai_agent_tasks(p_tenant_id uuid, p_agent text, p_days int default 90, p_limit int default 200)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not public.is_superadmin() then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'at', created_at, 'task', task_type, 'model', model,
      'tokens_in', tokens_in, 'tokens_out', tokens_out, 'cost', round(cost_usd,5), 'status', status
    ) order by created_at desc), '[]'::jsonb)
    from (select * from public.ai_usage_log
          where tenant_id=p_tenant_id and coalesce(agent_code,'(sin agente)')=p_agent
            and created_at > now() - make_interval(days=>p_days)
          order by created_at desc limit greatest(1, least(coalesce(p_limit,200),1000))) z);
end $function$;

revoke all on function public.get_ai_agent_tasks(uuid, text, int, int) from public;
grant execute on function public.get_ai_agent_tasks(uuid, text, int, int) to authenticated;

-- set_tenant_ai_billing ahora guarda también el NOMBRE del plan suscripto (param nuevo opcional al final).
drop function if exists public.set_tenant_ai_billing(uuid, numeric, numeric, boolean);
create or replace function public.set_tenant_ai_billing(p_tenant_id uuid, p_hub numeric, p_calls numeric,
    p_has_calls boolean, p_plan_name text default null)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.tenant_ai_billing(tenant_id, plan_hub_monthly, plan_calls_monthly, has_calls_plan, plan_name, updated_at)
    values(p_tenant_id, coalesce(p_hub,0), coalesce(p_calls,0), coalesce(p_has_calls,false), p_plan_name, now())
  on conflict (tenant_id) do update set plan_hub_monthly=excluded.plan_hub_monthly,
    plan_calls_monthly=excluded.plan_calls_monthly, has_calls_plan=excluded.has_calls_plan,
    plan_name=coalesce(excluded.plan_name, public.tenant_ai_billing.plan_name), updated_at=now();
  return jsonb_build_object('saved', true);
end $function$;
revoke all on function public.set_tenant_ai_billing(uuid, numeric, numeric, boolean, text) from public;
grant execute on function public.set_tenant_ai_billing(uuid, numeric, numeric, boolean, text) to authenticated;

commit;
