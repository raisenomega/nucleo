-- /planes · "Mi suscripción" (dashboard): desgloses tenant-facing del consumo de IA. ai_usage_log tiene
-- lectura SOLO-superadmin; estos RPCs SECURITY DEFINER exponen ÚNICAMENTE los agregados del tenant del
-- JWT (current_tenant()) — nunca otro tenant (aislamiento intacto). No crean tablas (no aplica tenant_id/RLS).

-- Serie diaria de interacciones de los últimos 30 días (gráfica de tendencia).
create or replace function public.get_my_ai_usage_daily()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _out jsonb;
begin
  if _t is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('d', d, 'calls', n, 'cost', round(c, 4)) order by d), '[]'::jsonb)
    into _out
    from (select created_at::date d, count(*) n, coalesce(sum(cost_usd), 0) c
            from public.ai_usage_log
            where tenant_id = _t and created_at >= (now() - interval '30 days')
            group by created_at::date) q;
  return _out;
end $function$;

-- Desglose del mes corriente por agente (gráfica de barras).
create or replace function public.get_my_ai_usage_by_agent()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _out jsonb;
begin
  if _t is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('agent', agent, 'calls', n, 'cost', round(c, 4)) order by n desc), '[]'::jsonb)
    into _out
    from (select coalesce(agent_code, '(sin agente)') agent, count(*) n, coalesce(sum(cost_usd), 0) c
            from public.ai_usage_log
            where tenant_id = _t and created_at >= date_trunc('month', now())
            group by agent_code) q;
  return _out;
end $function$;

grant execute on function public.get_my_ai_usage_daily() to authenticated;
grant execute on function public.get_my_ai_usage_by_agent() to authenticated;
