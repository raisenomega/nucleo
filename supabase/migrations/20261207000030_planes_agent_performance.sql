-- /planes · "Mi suscripción" → modal "Ver todos": performance REAL de agentes (tenant-facing). ai_usage_log
-- es solo-superadmin en lectura; estos RPCs SECURITY DEFINER exponen SOLO los agregados del tenant del JWT
-- (current_tenant()). No crean tablas. "Tokens" = tokens de IA (in+out); NO tienen que ver con conectores.

create or replace function public.get_my_agent_performance()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _agents jsonb; _tok bigint; _calls bigint; _ok bigint;
begin
  if _t is null then return jsonb_build_object('total_tokens',0,'total_calls',0,'total_ok',0,'agents','[]'::jsonb); end if;
  select coalesce(sum(tokens_in+tokens_out),0), coalesce(count(*),0), coalesce(count(*) filter (where status='ok'),0)
    into _tok, _calls, _ok
    from public.ai_usage_log where tenant_id=_t and created_at >= date_trunc('month', now());
  select coalesce(jsonb_agg(jsonb_build_object('agent',agent,'calls',n,'ok',ok,'tokens',tk,'cost',round(c,4)) order by n desc),'[]'::jsonb)
    into _agents
    from (select coalesce(agent_code,'(sin agente)') agent, count(*) n, count(*) filter (where status='ok') ok,
                 sum(tokens_in+tokens_out) tk, sum(cost_usd) c
            from public.ai_usage_log where tenant_id=_t and created_at >= date_trunc('month', now())
            group by agent_code) q;
  return jsonb_build_object('total_tokens',_tok,'total_calls',_calls,'total_ok',_ok,'agents',_agents);
end $function$;

create or replace function public.get_my_agent_daily()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _out jsonb;
begin
  if _t is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('d',d,'agent',agent,'calls',n) order by d),'[]'::jsonb)
    into _out
    from (select created_at::date d, coalesce(agent_code,'(sin agente)') agent, count(*) n
            from public.ai_usage_log where tenant_id=_t and created_at >= (now() - interval '30 days')
            group by created_at::date, agent_code) q;
  return _out;
end $function$;

grant execute on function public.get_my_agent_performance() to authenticated;
grant execute on function public.get_my_agent_daily() to authenticated;
