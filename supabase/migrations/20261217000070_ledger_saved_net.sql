-- D6 (media) — el ahorro por caching (saved_usd/saved_pct del ledger superadmin) sobreestimaba: contaba solo
-- la ganancia BRUTA de las lecturas de caché (cache_read × (input − cache_read)) e ignoraba la PRIMA de
-- escritura (cache_write = 1.25× input) que se paga para crear esa caché. El ahorro honesto es NETO:
--   neto = ganancia_lecturas − prima_escritura ; prima = cache_creation × (cache_write − input) = 0.25× input.
-- Puede ser negativo (si se escribió más caché de la que se leyó): eso también es honesto.
-- Base: la definición VIVA (20261205000080, la de mayor timestamp). Reproduce TODO idéntico salvo el bloque
-- de ahorro. CREATE OR REPLACE (conserva grants) + revoke/grant explícito. Solo superadmin. DB-only.
begin;

create or replace function public.get_ai_ledger_detail(p_tenant_id uuid, p_days int default 90)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _cost numeric; _cost30 numeric; _tokens bigint; _tokens_in bigint; _tokens_out bigint; _calls bigint; _sessions bigint;
        _saved numeric; _cost_orig numeric; _saved_pct numeric;
        _daily jsonb; _by_task jsonb; _by_agent jsonb; _by_model jsonb; _bill record; _income numeric; _margin numeric;
begin
  if not public.is_superadmin() then return jsonb_build_object('error','forbidden'); end if;
  select coalesce(sum(cost_usd),0), coalesce(sum(tokens_in+tokens_out),0),
         coalesce(sum(tokens_in),0), coalesce(sum(tokens_out),0), coalesce(count(*),0)
    into _cost, _tokens, _tokens_in, _tokens_out, _calls
  from public.ai_usage_log where tenant_id=p_tenant_id and created_at > now() - make_interval(days=>p_days);
  select coalesce(sum(cost_usd),0) into _cost30
  from public.ai_usage_log where tenant_id=p_tenant_id and created_at > now() - interval '30 days';
  -- Ahorro NETO por caching: ganancia de las lecturas (input − cache_read) MENOS la prima de escritura
  -- (cache_write − input = 0.25× input) que se pagó para crear la caché. Honesto: puede dar negativo.
  select coalesce(sum(coalesce(u.cache_read,0)/1000000.0*(coalesce(p.input_per_mtok,0)-coalesce(p.cache_read_per_mtok,0))),0)
       - coalesce(sum(coalesce(u.cache_creation,0)/1000000.0*(coalesce(p.cache_write_per_mtok,0)-coalesce(p.input_per_mtok,0))),0)
    into _saved
  from public.ai_usage_log u left join public.ai_model_prices p on p.model=u.model
  where u.tenant_id=p_tenant_id and u.created_at > now() - make_interval(days=>p_days);
  _cost_orig := _cost + _saved;
  _saved_pct := case when _cost_orig > 0 then round(_saved/_cost_orig*100,1) else 0 end;
  select count(*) into _sessions from public.agent_sessions
    where tenant_id=p_tenant_id and last_active_at > now() - make_interval(days=>p_days);
  select coalesce(jsonb_agg(jsonb_build_object('date', d, 'cost', round(c,4)) order by d),'[]'::jsonb) into _daily
  from (select created_at::date d, sum(cost_usd) c from public.ai_usage_log
        where tenant_id=p_tenant_id and created_at > now() - make_interval(days=>p_days) group by 1) z;
  select coalesce(jsonb_agg(jsonb_build_object('task', task_type, 'cost', round(c,4), 'tokens', tk, 'tin', tki, 'tout', tko,
           'calls', n, 'failed', nf, 'partial', np) order by c desc),'[]'::jsonb) into _by_task
  from (select task_type, sum(cost_usd) c, sum(tokens_in+tokens_out) tk, sum(tokens_in) tki, sum(tokens_out) tko, count(*) n,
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
  select coalesce(jsonb_agg(jsonb_build_object('model', model, 'cost', round(c,4), 'tokens', tk, 'tin', tki, 'tout', tko,
           'calls', n) order by c desc),'[]'::jsonb) into _by_model
  from (select model, sum(cost_usd) c, sum(tokens_in+tokens_out) tk, sum(tokens_in) tki, sum(tokens_out) tko, count(*) n
        from public.ai_usage_log where tenant_id=p_tenant_id and created_at > now() - make_interval(days=>p_days)
        group by model) z;
  select plan_hub_monthly, plan_calls_monthly, has_calls_plan, plan_name into _bill
    from public.tenant_ai_billing where tenant_id=p_tenant_id;
  _income := coalesce(_bill.plan_hub_monthly,0) + case when coalesce(_bill.has_calls_plan,false) then coalesce(_bill.plan_calls_monthly,0) else 0 end;
  _margin := _income - _cost30;
  return jsonb_build_object(
    'days', p_days, 'cost', round(_cost,4), 'tokens', _tokens, 'tokens_in', _tokens_in, 'tokens_out', _tokens_out,
    'calls', _calls, 'sessions', _sessions,
    'saved_usd', round(_saved,4), 'cost_original', round(_cost_orig,4), 'saved_pct', _saved_pct,
    'rate_per_day', round(_cost30/30.0,4), 'proj30', round(_cost30,2), 'proj60', round(_cost30*2,2), 'proj90', round(_cost30*3,2),
    'billing', jsonb_build_object('plan_name', coalesce(_bill.plan_name,''), 'plan_hub_monthly', coalesce(_bill.plan_hub_monthly,0),
       'plan_calls_monthly', coalesce(_bill.plan_calls_monthly,0), 'has_calls_plan', coalesce(_bill.has_calls_plan,false),
       'income_monthly', round(_income,4), 'cost_monthly', round(_cost30,4), 'margin_monthly', round(_margin,4),
       'margin_pct', case when _income>0 then round(_margin/_income*100,1) else 0 end),
    'daily', _daily, 'by_task', _by_task, 'by_agent', _by_agent, 'by_model', _by_model);
end $function$;
revoke all on function public.get_ai_ledger_detail(uuid, int) from public, anon;
grant execute on function public.get_ai_ledger_detail(uuid, int) to authenticated;

commit;
