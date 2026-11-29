-- Libro Mayor EXPANDIDO (medir por agente/tarea/resultado). Fuente rica: una fila por LLAMADA LLM.
-- Absorbe GAP-2: los reportes (Informe de Junta/Mesa) quedan logueados con su tipo. El Edge llama
-- log_ai_usage tras cada llamada (corre con el JWT del tenant → current_tenant()). Costo computado
-- desde ai_model_prices. status ∈ {ok, failed, partial}. Lectura del libro: sólo superadmin (RPCs aparte).

begin;

create table if not exists public.ai_usage_log (
  id          bigint generated always as identity primary key,
  tenant_id   uuid not null,
  agent_code  text,
  task_type   text not null default 'chat',   -- chat | informe | mesa | ping | floor | board | ...
  model       text,
  tokens_in   integer not null default 0,
  tokens_out  integer not null default 0,
  cache_read  integer not null default 0,
  cost_usd    numeric not null default 0,
  status      text not null default 'ok',      -- ok | failed | partial
  created_at  timestamptz not null default now()
);
create index if not exists ai_usage_log_tenant_time  on public.ai_usage_log (tenant_id, created_at desc);
create index if not exists ai_usage_log_tenant_agent on public.ai_usage_log (tenant_id, agent_code, created_at desc);
alter table public.ai_usage_log enable row level security;  -- escritura por RPC DEFINER; lectura por RPCs superadmin

create or replace function public.log_ai_usage(p_agent_code text, p_task_type text, p_model text,
    p_tokens_in integer, p_tokens_out integer, p_status text default 'ok', p_cache_read integer default 0)
 returns void language plpgsql security definer set search_path to 'public' as $function$
declare _t uuid := current_tenant(); _cost numeric;
begin
  if _t is null then return; end if;   -- sin tenant (anon) no se loguea
  select coalesce(p_tokens_in,0)/1000000.0*coalesce(pr.input_per_mtok,0)
       + coalesce(p_tokens_out,0)/1000000.0*coalesce(pr.output_per_mtok,0)
       + coalesce(p_cache_read,0)/1000000.0*coalesce(pr.cache_read_per_mtok,0)
    into _cost from public.ai_model_prices pr where pr.model = p_model;
  insert into public.ai_usage_log(tenant_id, agent_code, task_type, model, tokens_in, tokens_out, cache_read, cost_usd, status)
    values(_t, nullif(p_agent_code,''), coalesce(nullif(p_task_type,''),'chat'), p_model,
           coalesce(p_tokens_in,0), coalesce(p_tokens_out,0), coalesce(p_cache_read,0),
           coalesce(_cost,0), coalesce(nullif(p_status,''),'ok'));
end $function$;

-- Qué plan de Núcleo tiene el tenant.
alter table public.tenant_ai_billing add column if not exists plan_name text;

-- Precio por agente (catálogo global) → para medir rentabilidad por agente (precio vs consumo).
create table if not exists public.agent_pricing (
  agent_code    text primary key,
  monthly_price numeric not null default 0,
  updated_at    timestamptz not null default now()
);
alter table public.agent_pricing enable row level security;

create or replace function public.set_agent_price(p_agent_code text, p_price numeric)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.agent_pricing(agent_code, monthly_price, updated_at)
    values(p_agent_code, coalesce(p_price,0), now())
  on conflict (agent_code) do update set monthly_price=excluded.monthly_price, updated_at=now();
  return jsonb_build_object('saved', true);
end $function$;

revoke all on function public.log_ai_usage(text,text,text,integer,integer,text,integer) from public;
revoke all on function public.set_agent_price(text, numeric) from public;
grant execute on function public.log_ai_usage(text,text,text,integer,integer,text,integer) to authenticated;
grant execute on function public.set_agent_price(text, numeric) to authenticated;

commit;
