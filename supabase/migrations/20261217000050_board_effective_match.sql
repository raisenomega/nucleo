-- D5 (media) — el board superadmin mentía sobre el modelo efectivo. get_agent_model_board calculaba
-- effective = override ?? modelo-global (resolución vieja), ignorando el TECHO de tier del catálogo que el
-- Edge SÍ aplica (effectiveModel en _shared/ai-core.ts: override ?? min-rank(TIER_MODEL[catalog_tier], global)).
-- Resultado: para un agente sin override con model_tier más barato que el global (p.ej. floor→haiku), el
-- Edge corre haiku pero el board mostraba el global. Esta migración alinea el board con el Edge, EXACTO.
-- DB-only (cero cambio Edge). La demo queda sin tier (LEY wudy), igual que el Edge (tiers solo si !isDemo).
begin;

-- Helpers inmutables que espejan TIER_MODEL y rankOf de ai-core.ts (haiku<sonnet<opus; desconocido=sonnet=2).
create or replace function public._tier_model(t text) returns text
 language sql immutable set search_path to 'public' as $fn$
  select case t when 'haiku' then 'claude-haiku-5-5'
                when 'sonnet' then 'claude-sonnet-5-5'
                when 'opus' then 'claude-opus-5-5'
                else null end;
$fn$;
create or replace function public._model_rank(m text) returns int
 language sql immutable set search_path to 'public' as $fn$
  select case when m like '%haiku%' then 1 when m like '%opus%' then 3 else 2 end;
$fn$;

-- Board con 'effective' EXACTO al Edge + 'catalog_tier' para transparencia (por qué baja).
create or replace function public.get_agent_model_board(p_tenant_id uuid)
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare _tmodel text; _demo boolean; _res jsonb;
begin
  if not public.is_superadmin() then return '[]'::jsonb; end if;
  select coalesce(nullif(model,''),'claude-sonnet-5-5') into _tmodel from public.tenant_ai_config where tenant_id=p_tenant_id;
  _tmodel := coalesce(_tmodel,'claude-sonnet-5-5');
  select coalesce(is_demo_tenant,false) into _demo from public.tenants where id=p_tenant_id;
  select coalesce(jsonb_agg(jsonb_build_object(
    'agent', p.agent_code, 'tier', p.tier, 'recommended', p.recommended_model, 'rationale', p.rationale,
    'override', o.model,
    'catalog_tier', c.model_tier,
    -- EXACTO a effectiveModel: override gana; si no, el más barato entre el modelo del tier y el global
    -- (techo solo-baja). Demo o sin tier en catálogo => global, igual que el Edge.
    'effective', coalesce(
      o.model,
      case
        when _demo or public._tier_model(c.model_tier) is null then _tmodel
        when public._model_rank(public._tier_model(c.model_tier)) <= public._model_rank(_tmodel)
          then public._tier_model(c.model_tier)
        else _tmodel
      end)
  ) order by p.agent_code), '[]'::jsonb) into _res
  from public.agent_model_policy p
  left join public.tenant_agent_model o on o.tenant_id=p_tenant_id and o.agent_code=p.agent_code
  left join public.agents_catalog c on c.code=p.agent_code and c.active=true;
  return jsonb_build_object('tenant_model', _tmodel, 'agents', _res);
end $function$;
revoke all on function public.get_agent_model_board(uuid) from public;
grant execute on function public.get_agent_model_board(uuid) to authenticated;

commit;
