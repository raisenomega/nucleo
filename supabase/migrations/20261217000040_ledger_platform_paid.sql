-- D4 (media) — honestidad del techo 85%: no inflar la medición del tenant con lo que paga la PLATAFORMA.
-- Sophia nav (agent_code='sophia', key global del Edge) y form-extract (task='form_extract', key global) son
-- servicios de plataforma que hoy loguean bajo current_tenant() => su costo suma al tenant aunque NO lo paga.
--
-- Solución: columna GENERADA platform_paid (determinista, un único lugar; auto-aplica a filas existentes y
-- futuras; NO toca las RPC de escritura del hot-path, log_ai_usage/_for quedan intactas) + las 3 RPC
-- tenant-facing de consumo excluyen platform_paid. El ledger superadmin (otra fuente) ve todo, sin cambio.
-- web-agent-chat/train (vendedor_web) usan BYOK del tenant => correctamente atribuidos, NO se tocan.
begin;

-- 1) Marca determinista de "lo paga la plataforma, no el tenant". Columna generada STORED: se computa sola
--    en cada insert y para todas las filas ya existentes. Idempotente.
alter table public.ai_usage_log
  add column if not exists platform_paid boolean
  generated always as (coalesce(agent_code,'') = 'sophia' or coalesce(task_type,'') = 'form_extract') stored;

-- 2) Total del mes (alimenta el techo 85%): excluye lo que paga la plataforma.
create or replace function public.get_my_ai_usage_month()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _calls bigint; _tokens bigint; _cost numeric;
begin
  if _t is null then return jsonb_build_object('calls', 0, 'tokens', 0, 'cost', 0); end if;
  select coalesce(count(*), 0), coalesce(sum(tokens_in + tokens_out), 0), coalesce(sum(cost_usd), 0)
    into _calls, _tokens, _cost
    from public.ai_usage_log
    where tenant_id = _t and created_at >= date_trunc('month', now()) and not platform_paid;
  return jsonb_build_object('calls', _calls, 'tokens', _tokens, 'cost', round(_cost, 4));
end $function$;

-- 3) Serie diaria (30d): excluye plataforma.
create or replace function public.get_my_ai_usage_daily()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _out jsonb;
begin
  if _t is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('d', d, 'calls', n, 'cost', round(c, 4)) order by d), '[]'::jsonb)
    into _out
    from (select created_at::date d, count(*) n, coalesce(sum(cost_usd), 0) c
            from public.ai_usage_log
            where tenant_id = _t and created_at >= (now() - interval '30 days') and not platform_paid
            group by created_at::date) q;
  return _out;
end $function$;

-- 4) Desglose por agente (mes): excluye plataforma.
create or replace function public.get_my_ai_usage_by_agent()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _out jsonb;
begin
  if _t is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(jsonb_build_object('agent', agent, 'calls', n, 'cost', round(c, 4)) order by n desc), '[]'::jsonb)
    into _out
    from (select coalesce(agent_code, '(sin agente)') agent, count(*) n, coalesce(sum(cost_usd), 0) c
            from public.ai_usage_log
            where tenant_id = _t and created_at >= date_trunc('month', now()) and not platform_paid
            group by agent_code) q;
  return _out;
end $function$;

commit;
