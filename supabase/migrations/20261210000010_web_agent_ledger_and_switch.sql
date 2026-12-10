-- FEATURE · Agente Web (vendedor_web) — C.3: Libro Mayor de IA + switch super-admin por tenant.
-- SSOT: docs-nucleo/agente-chat.md. Reusa el andamiaje del Libro Mayor (dev@nucleo.com): ai_usage_log +
-- ai_model_prices. NO crea UI ni toca el catálogo/marketplace (aislamiento del agente web intacto).
begin;

-- 1) Variante de log con tenant EXPLÍCITO: el chat público es ANÓNIMO (service role, sin current_tenant()),
--    así que log_ai_usage (que usa current_tenant()) no le sirve. Misma fórmula de costo que el original.
create or replace function public.log_ai_usage_for(p_tenant_id uuid, p_agent_code text, p_task_type text, p_model text,
    p_tokens_in integer, p_tokens_out integer, p_status text default 'ok', p_cache_read integer default 0)
 returns void language plpgsql security definer set search_path to 'public' as $fn$
declare _cost numeric;
begin
  if p_tenant_id is null then return; end if;
  select coalesce(p_tokens_in,0)/1000000.0*coalesce(pr.input_per_mtok,0)
       + coalesce(p_tokens_out,0)/1000000.0*coalesce(pr.output_per_mtok,0)
       + coalesce(p_cache_read,0)/1000000.0*coalesce(pr.cache_read_per_mtok,0)
    into _cost from public.ai_model_prices pr where pr.model = p_model;
  insert into public.ai_usage_log(tenant_id, agent_code, task_type, model, tokens_in, tokens_out, cache_read, cost_usd, status)
    values(p_tenant_id, nullif(p_agent_code,''), coalesce(nullif(p_task_type,''),'chat'), p_model,
           coalesce(p_tokens_in,0), coalesce(p_tokens_out,0), coalesce(p_cache_read,0),
           coalesce(_cost,0), coalesce(nullif(p_status,''),'ok'));
end $fn$;
revoke all on function public.log_ai_usage_for(uuid,text,text,text,integer,integer,text,integer) from public;
grant execute on function public.log_ai_usage_for(uuid,text,text,text,integer,integer,text,integer) to service_role;

-- 2) Switch super-admin por tenant (ON/OFF del agente web). Vive en web_agent_config (donde ya lee el Edge).
alter table public.web_agent_config add column if not exists enabled boolean not null default true;

create or replace function public.admin_set_web_agent(p_tenant_id uuid, p_enabled boolean)
 returns void language plpgsql security definer set search_path = public as $fn$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.web_agent_config (tenant_id, enabled) values (p_tenant_id, coalesce(p_enabled,true))
    on conflict (tenant_id) do update set enabled = excluded.enabled, updated_at = now();
end $fn$;
grant execute on function public.admin_set_web_agent(uuid, boolean) to authenticated;

-- 3) La grilla super-admin (/tenants) ahora trae el estado del switch del agente web, sin tocar el catálogo.
create or replace function public.admin_list_tenants()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', t.id, 'legalName', t.legal_name, 'slug', t.slug,
      'isDemo', coalesce(t.is_demo_tenant, false),
      'webAgentEnabled', coalesce((select wac.enabled from public.web_agent_config wac where wac.tenant_id = t.id), true),
      'agents', coalesce((select jsonb_agg(e.agent_code order by e.agent_code)
                          from public.agent_entitlements e where e.tenant_id = t.id and e.active), '[]'::jsonb)
    ) order by t.legal_name) from public.tenants t), '[]'::jsonb);
end; $$;
grant execute on function public.admin_list_tenants() to authenticated;

commit;
