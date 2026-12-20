-- ============================================================================
-- CERT-STARTER #12/#15 · Agente Web IA con PLATFORM-PAY + CUOTA DURA.
--   Hoy el agente web solo usa la key de plataforma si el tenant es DEMO; un
--   Starter real (no demo, sin BYOK) queda apagado ('ai_not_configured') pese a
--   que la card vende "Agente Web IA 24/7". Modelo acordado (byok-rollout): nace
--   IA de plataforma + cuota; al tope → upsell o BYOK.
--   Este RPC es el gate determinista que el Edge consulta ANTES de usar AI_KEY:
--     · piso duro de MENSAJES del agente web: Starter = 3.000 msgs/mes
--     · refuerzo de MARGEN en $: gasto IA TOTAL del tenant en el mes ≤ $29 (Starter)
--   Cualquiera que se cruce → ok=false (el Edge no gasta la key global y degrada).
--   Caps = economía propia de la plataforma (no marca de cliente). Plan sin cupo
--   definido → ok=false 'plan_sin_cupo_plataforma' (Pro/Enterprise se cablean en su
--   propia certificación; mientras, mantienen su comportamiento actual, sin regresión).
--   DEFINER service_role-only (lo invoca el Edge web-agent-chat con service role).
-- ============================================================================
begin;

create or replace function public._web_agent_quota_ok(_tenant_id uuid)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $fn$
declare _plan text; _cap_msgs int; _cap_usd numeric; _used_msgs int; _used_usd numeric;
begin
  if _tenant_id is null then return jsonb_build_object('ok', false, 'reason', 'no_tenant'); end if;
  select plan_base into _plan from public.tenant_subscription where tenant_id = _tenant_id;
  _plan := coalesce(_plan, 'plan_starter');  -- sin fila → piso Starter (el más restrictivo)

  if _plan = 'plan_starter' then
    _cap_msgs := 3000; _cap_usd := 29.00;
  else
    return jsonb_build_object('ok', false, 'reason', 'plan_sin_cupo_plataforma', 'plan', _plan);
  end if;

  -- Mensajes del AGENTE WEB en el mes corriente (piso duro).
  select count(*) into _used_msgs
    from public.ai_usage_log
   where tenant_id = _tenant_id and agent_code = 'vendedor_web'
     and status = 'ok' and created_at >= date_trunc('month', now());

  -- Gasto IA TOTAL del tenant en el mes (refuerzo de margen en $).
  select coalesce(sum(cost_usd), 0) into _used_usd
    from public.ai_usage_log
   where tenant_id = _tenant_id and created_at >= date_trunc('month', now());

  if _used_msgs >= _cap_msgs then
    return jsonb_build_object('ok', false, 'reason', 'msgs', 'used_msgs', _used_msgs, 'cap_msgs', _cap_msgs);
  end if;
  if _used_usd >= _cap_usd then
    return jsonb_build_object('ok', false, 'reason', 'usd', 'used_usd', round(_used_usd, 4), 'cap_usd', _cap_usd);
  end if;

  return jsonb_build_object('ok', true, 'used_msgs', _used_msgs, 'cap_msgs', _cap_msgs,
                            'used_usd', round(_used_usd, 4), 'cap_usd', _cap_usd);
end $fn$;

revoke all on function public._web_agent_quota_ok(uuid) from public, anon, authenticated;
grant execute on function public._web_agent_quota_ok(uuid) to service_role;

commit;
