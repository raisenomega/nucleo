-- Ledger COMPLETO y EXACTO (L1+L2): cuenta la CREACIÓN de caché (cache-write, ~1.25x input)
-- que hoy no se contabiliza. Añade columna + precio + recrea los 2 sinks con el término cache-write.
-- Seguro de reaplicar (idempotente). Compatible hacia atrás: p_cache_creation tiene default 0,
-- así el Edge viejo (que no lo pasa) sigue funcionando hasta que se despliegue el Edge nuevo.
begin;

-- 1) Columna de creación de caché en el Libro Mayor.
alter table public.ai_usage_log add column if not exists cache_creation integer not null default 0;

-- 2) Precio de cache-write por modelo (TTL 5m = 1.25x input). Se siembra desde input vigente.
alter table public.ai_model_prices add column if not exists cache_write_per_mtok numeric;
update public.ai_model_prices
   set cache_write_per_mtok = round(coalesce(input_per_mtok,0) * 1.25, 4)
 where cache_write_per_mtok is null;

-- 3) log_ai_usage (tenant JWT) — recreado con p_cache_creation + término de costo cache-write.
drop function if exists public.log_ai_usage(text,text,text,integer,integer,text,integer);
create function public.log_ai_usage(p_agent_code text, p_task_type text, p_model text,
    p_tokens_in integer, p_tokens_out integer, p_status text default 'ok',
    p_cache_read integer default 0, p_cache_creation integer default 0)
 returns void language plpgsql security definer set search_path to 'public' as $fn$
declare _t uuid := current_tenant(); _cost numeric;
begin
  if _t is null then return; end if;
  select coalesce(p_tokens_in,0)/1000000.0*coalesce(pr.input_per_mtok,0)
       + coalesce(p_tokens_out,0)/1000000.0*coalesce(pr.output_per_mtok,0)
       + coalesce(p_cache_read,0)/1000000.0*coalesce(pr.cache_read_per_mtok,0)
       + coalesce(p_cache_creation,0)/1000000.0*coalesce(pr.cache_write_per_mtok,0)
    into _cost from public.ai_model_prices pr where pr.model = p_model;
  insert into public.ai_usage_log(tenant_id, agent_code, task_type, model, tokens_in, tokens_out, cache_read, cache_creation, cost_usd, status)
    values(_t, nullif(p_agent_code,''), coalesce(nullif(p_task_type,''),'chat'), p_model,
           coalesce(p_tokens_in,0), coalesce(p_tokens_out,0), coalesce(p_cache_read,0), coalesce(p_cache_creation,0),
           coalesce(_cost,0), coalesce(nullif(p_status,''),'ok'));
end $fn$;
revoke all on function public.log_ai_usage(text,text,text,integer,integer,text,integer,integer) from public, anon;
grant execute on function public.log_ai_usage(text,text,text,integer,integer,text,integer,integer) to authenticated;

-- 4) log_ai_usage_for (service_role, tenant explícito) — mismo término cache-write.
drop function if exists public.log_ai_usage_for(uuid,text,text,text,integer,integer,text,integer);
create function public.log_ai_usage_for(p_tenant_id uuid, p_agent_code text, p_task_type text, p_model text,
    p_tokens_in integer, p_tokens_out integer, p_status text default 'ok',
    p_cache_read integer default 0, p_cache_creation integer default 0)
 returns void language plpgsql security definer set search_path to 'public' as $fn$
declare _cost numeric;
begin
  if p_tenant_id is null then return; end if;
  select coalesce(p_tokens_in,0)/1000000.0*coalesce(pr.input_per_mtok,0)
       + coalesce(p_tokens_out,0)/1000000.0*coalesce(pr.output_per_mtok,0)
       + coalesce(p_cache_read,0)/1000000.0*coalesce(pr.cache_read_per_mtok,0)
       + coalesce(p_cache_creation,0)/1000000.0*coalesce(pr.cache_write_per_mtok,0)
    into _cost from public.ai_model_prices pr where pr.model = p_model;
  insert into public.ai_usage_log(tenant_id, agent_code, task_type, model, tokens_in, tokens_out, cache_read, cache_creation, cost_usd, status)
    values(p_tenant_id, nullif(p_agent_code,''), coalesce(nullif(p_task_type,''),'chat'), p_model,
           coalesce(p_tokens_in,0), coalesce(p_tokens_out,0), coalesce(p_cache_read,0), coalesce(p_cache_creation,0),
           coalesce(_cost,0), coalesce(nullif(p_status,''),'ok'));
end $fn$;
revoke all on function public.log_ai_usage_for(uuid,text,text,text,integer,integer,text,integer,integer) from public, anon, authenticated;
grant execute on function public.log_ai_usage_for(uuid,text,text,text,integer,integer,text,integer,integer) to service_role;

commit;
