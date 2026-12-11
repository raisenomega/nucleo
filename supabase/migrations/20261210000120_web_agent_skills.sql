-- FEATURE · Agente Web — WEBAG-SKILLS-1: pestaña Habilidades (híbrida ver + toggles).
-- Dos interruptores por tenant en web_agent_config (1-fila, RLS wac_read por current_tenant()).
-- Escritura por RPC SECURITY DEFINER gateada a can_access_module('support','edit') — espeja
-- set_web_agent_autonomy (migr ...030). El Edge web-agent-chat los CONSUME en vivo:
--   vision_enabled=false → ignora las fotos del cliente (ahorra tokens BYOK).
--   quote_enabled=false  → retira la tool crear_cotizacion (el agente solo capta leads).
-- Crear-lead y derivar a bandeja NO se apagan (core del agente).
alter table public.web_agent_config
  add column if not exists vision_enabled boolean not null default true;
alter table public.web_agent_config
  add column if not exists quote_enabled boolean not null default true;

create or replace function public.set_web_agent_skills(p_vision boolean, p_quote boolean)
 returns void language plpgsql security definer set search_path = public as $fn$
begin
  if not public.can_access_module('support','edit') then raise exception 'No autorizado' using errcode='42501'; end if;
  insert into public.web_agent_config (tenant_id, vision_enabled, quote_enabled, updated_at, updated_by)
    values (current_tenant(), coalesce(p_vision,true), coalesce(p_quote,true), now(), auth.uid())
  on conflict (tenant_id) do update set
    vision_enabled = excluded.vision_enabled, quote_enabled = excluded.quote_enabled,
    updated_at = now(), updated_by = auth.uid();
end $fn$;
grant execute on function public.set_web_agent_skills(boolean, boolean) to authenticated;
