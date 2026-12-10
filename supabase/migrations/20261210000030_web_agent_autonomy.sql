-- FEATURE · Agente Web — G.1: switch Modo supervisado/autónomo + canales de envío.
-- SSOT: docs-nucleo/01-agente-chat-cotizacion-envio.md (§3-§6).
--
-- Columnas en web_agent_config (1-fila por tenant, ya con RLS wac_read por current_tenant()).
-- Escritura por RPC SECURITY DEFINER gateada a can_access_module('support','edit') — espeja
-- save_web_agent_identity (migr ...010). G.1 persiste el modo; el Edge lo CONSUME en G.2.
--   autonomy_mode     : 'supervised' (default, fail-safe) | 'autonomous'
--   autonomy_channels : subconjunto de {email, whatsapp}; solo aplica en autónomo (en supervisado = vacío).
alter table public.web_agent_config
  add column if not exists autonomy_mode text not null default 'supervised'
    check (autonomy_mode in ('supervised','autonomous'));
alter table public.web_agent_config
  add column if not exists autonomy_channels text[] not null default '{}';

create or replace function public.set_web_agent_autonomy(p_mode text, p_channels text[])
 returns void language plpgsql security definer set search_path = public as $fn$
declare _chs text[];
begin
  if not public.can_access_module('support','edit') then raise exception 'No autorizado' using errcode='42501'; end if;
  if coalesce(p_mode,'') not in ('supervised','autonomous') then raise exception 'modo inválido' using errcode='22023'; end if;
  -- Sanea: solo canales conocidos y únicos; en supervisado se fuerzan vacíos (fail-safe).
  select coalesce(array_agg(distinct c), '{}') into _chs
    from unnest(coalesce(p_channels,'{}'::text[])) c where c in ('email','whatsapp');
  if p_mode = 'supervised' then _chs := '{}'; end if;
  insert into public.web_agent_config (tenant_id, autonomy_mode, autonomy_channels, updated_at, updated_by)
    values (current_tenant(), p_mode, _chs, now(), auth.uid())
  on conflict (tenant_id) do update set
    autonomy_mode = excluded.autonomy_mode, autonomy_channels = excluded.autonomy_channels,
    updated_at = now(), updated_by = auth.uid();
end $fn$;
grant execute on function public.set_web_agent_autonomy(text, text[]) to authenticated;
