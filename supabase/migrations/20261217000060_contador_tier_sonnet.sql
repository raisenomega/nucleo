-- CALIDAD > costo (ley "calidad nunca se sacrifica"): contador es el ÚNICO de 21 agentes que corría por
-- debajo de sonnet (en haiku), contradiciendo su propia política 1x1 (agent_model_policy: standard /
-- claude-sonnet-5-5, "Llena formularios PDF casilla por casilla, proyecciones y amortizaciones: trabajo
-- exacto."). El catálogo (seed viejo) lo dejó en haiku y el Edge usa el catálogo. Lo alineamos a sonnet:
-- trabajo fiscal exacto no se arriesga por el ahorro de un solo agente (los otros 20 ya corren sonnet).
-- Idempotente. El techo "solo baja" sigue intacto (sonnet = global de hoy; nunca sube por encima).
begin;

update public.agents_catalog set model_tier = 'sonnet' where code = 'contador' and model_tier <> 'sonnet';

commit;
