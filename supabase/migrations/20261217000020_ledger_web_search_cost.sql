-- Ledger: costear el web_search server-side de Anthropic (web_search_20250305 = $10/1000 = $0.01/búsqueda),
-- que hoy no se contabiliza. Añade columna + param p_web_search a las 2 RPC + término de costo.
-- Idempotente y compatible hacia atrás: p_web_search default 0 → el Edge viejo (sin el param) sigue funcionando.
begin;

-- 1) Conteo de búsquedas web por fila del Libro Mayor.
alter table public.ai_usage_log add column if not exists web_search_requests integer not null default 0;

-- 2) log_ai_usage (tenant JWT) — recreada con p_web_search + término de costo (0.01 USD/búsqueda).
drop function if exists public.log_ai_usage(text,text,text,integer,integer,text,integer,integer);
create function public.log_ai_usage(p_agent_code text, p_task_type text, p_model text,
    p_tokens_in integer, p_tokens_out integer, p_status text default 'ok',
    p_cache_read integer default 0, p_cache_creation integer default 0, p_web_search integer default 0)
 returns void language plpgsql security definer set search_path to 'public' as $fn$
declare _t uuid := current_tenant(); _cost numeric;
begin
  if _t is null then return; end if;
  select coalesce(p_tokens_in,0)/1000000.0*coalesce(pr.input_per_mtok,0)
       + coalesce(p_tokens_out,0)/1000000.0*coalesce(pr.output_per_mtok,0)
       + coalesce(p_cache_read,0)/1000000.0*coalesce(pr.cache_read_per_mtok,0)
       + coalesce(p_cache_creation,0)/1000000.0*coalesce(pr.cache_write_per_mtok,0)
       + coalesce(p_web_search,0) * 0.01   -- web_search_20250305: $10/1000 = $0.01 por búsqueda
    into _cost from public.ai_model_prices pr where pr.model = p_model;
  -- Si el modelo no está en precios, el costo de tokens es null pero la búsqueda igual se cuenta.
  insert into public.ai_usage_log(tenant_id, agent_code, task_type, model, tokens_in, tokens_out, cache_read, cache_creation, web_search_requests, cost_usd, status)
    values(_t, nullif(p_agent_code,''), coalesce(nullif(p_task_type,''),'chat'), p_model,
           coalesce(p_tokens_in,0), coalesce(p_tokens_out,0), coalesce(p_cache_read,0), coalesce(p_cache_creation,0), coalesce(p_web_search,0),
           coalesce(_cost, coalesce(p_web_search,0) * 0.01), coalesce(nullif(p_status,''),'ok'));
end $fn$;
revoke all on function public.log_ai_usage(text,text,text,integer,integer,text,integer,integer,integer) from public, anon;
grant execute on function public.log_ai_usage(text,text,text,integer,integer,text,integer,integer,integer) to authenticated;

-- 3) log_ai_usage_for (service_role, tenant explícito) — mismo término web_search.
drop function if exists public.log_ai_usage_for(uuid,text,text,text,integer,integer,text,integer,integer);
create function public.log_ai_usage_for(p_tenant_id uuid, p_agent_code text, p_task_type text, p_model text,
    p_tokens_in integer, p_tokens_out integer, p_status text default 'ok',
    p_cache_read integer default 0, p_cache_creation integer default 0, p_web_search integer default 0)
 returns void language plpgsql security definer set search_path to 'public' as $fn$
declare _cost numeric;
begin
  if p_tenant_id is null then return; end if;
  select coalesce(p_tokens_in,0)/1000000.0*coalesce(pr.input_per_mtok,0)
       + coalesce(p_tokens_out,0)/1000000.0*coalesce(pr.output_per_mtok,0)
       + coalesce(p_cache_read,0)/1000000.0*coalesce(pr.cache_read_per_mtok,0)
       + coalesce(p_cache_creation,0)/1000000.0*coalesce(pr.cache_write_per_mtok,0)
       + coalesce(p_web_search,0) * 0.01
    into _cost from public.ai_model_prices pr where pr.model = p_model;
  insert into public.ai_usage_log(tenant_id, agent_code, task_type, model, tokens_in, tokens_out, cache_read, cache_creation, web_search_requests, cost_usd, status)
    values(p_tenant_id, nullif(p_agent_code,''), coalesce(nullif(p_task_type,''),'chat'), p_model,
           coalesce(p_tokens_in,0), coalesce(p_tokens_out,0), coalesce(p_cache_read,0), coalesce(p_cache_creation,0), coalesce(p_web_search,0),
           coalesce(_cost, coalesce(p_web_search,0) * 0.01), coalesce(nullif(p_status,''),'ok'));
end $fn$;
revoke all on function public.log_ai_usage_for(uuid,text,text,text,integer,integer,text,integer,integer,integer) from public, anon, authenticated;
grant execute on function public.log_ai_usage_for(uuid,text,text,text,integer,integer,text,integer,integer,integer) to service_role;

commit;
