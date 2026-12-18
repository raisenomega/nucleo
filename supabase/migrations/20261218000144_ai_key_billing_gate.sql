-- ============================================================================
-- A2·2b · Apagar la IA al tenant con billing bloqueado (impago, gracia vencida).
--   Chokepoint ÚNICO server-side: get_tenant_ai_key. Las 5 funciones de IA
--   (agent-chat, web-agent-chat, web-agent-train, optimizer-observe y la SELLADA
--   optimizer-run) obtienen la key SOLO por este RPC y abortan si viene null.
--   Gatear aquí apaga foreground + background sin tocar una sola línea de Edge.
--   Criterio = espejo exacto de billing-state.ts (A2·2a): bloqueado ⟺
--     status='disabled'  OR  (status='paused' AND (grace_until IS NULL OR grace_until <= now())).
--   En gracia (paused + grace_until futuro) la IA sigue viva. Sin fila / demo /
--   super-admin → nunca bloqueado (defaults honestos; protege LEY wudy).
-- ============================================================================
begin;

create or replace function public.get_tenant_ai_key(p_tenant_id uuid)
 returns text language plpgsql security definer set search_path to 'public','vault'
as $fn$
declare _vn text; _key text;
begin
  -- A2·2b: billing bloqueado → sin key (apaga toda la IA, incl. background)
  perform 1 from public.tenant_subscription
   where tenant_id = p_tenant_id
     and (status = 'disabled'
          or (status = 'paused' and (grace_until is null or grace_until <= now())));
  if found then return null; end if;

  select ai_key_vault_name into _vn from public.tenant_ai_config where tenant_id=p_tenant_id and ai_enabled=true;
  if _vn is null then return null; end if;
  select decrypted_secret into _key from vault.decrypted_secrets where name=_vn limit 1;
  insert into public.audit_log(tenant_id, action, entity_type, entity_id, risk_level)
    values(p_tenant_id, 'ai_key_access', 'tenant_ai_config', p_tenant_id, 'high');
  return _key;
end $fn$;

-- Grants (gotcha DROP/CREATE: re-afirmar; SOLO service_role lee el secreto descifrado)
revoke execute on function public.get_tenant_ai_key(uuid) from public, anon, authenticated;
grant  execute on function public.get_tenant_ai_key(uuid) to service_role;

commit;
