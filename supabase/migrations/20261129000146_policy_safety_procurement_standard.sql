-- FIX del audit (HIGH): agent_model_policy recomendaba safety y procurement en tier 'floor'/haiku, PERO:
--   (1) el 1×1 los reprobó en Haiku ("vago") y se validaron en Sonnet, y
--   (2) ahora CITAN autoridad/mercado EXTERNO vía websearch (OSHA/PROSHA; precio de mercado/proveedor alterno),
-- así que un agente de websearch NUNCA debe caer a Haiku floor. "Aplicar recomendados (1×1)" los degradaría en
-- silencio al modelo que FALLÓ. Se promueven a tier 'standard'/sonnet-5-5 para alinear la política con la evidencia.

begin;

update public.agent_model_policy
  set tier = 'standard', recommended_model = 'claude-sonnet-5-5',
      rationale = 'Usa websearch (OSHA/PROSHA) + el 1×1 reprobó Haiku (vago): necesita Sonnet.',
      updated_at = now()
  where agent_code = 'safety';

update public.agent_model_policy
  set tier = 'standard', recommended_model = 'claude-sonnet-5-5',
      rationale = 'Usa websearch (precio de mercado/proveedor alterno) + el 1×1 reprobó Haiku (vago): necesita Sonnet.',
      updated_at = now()
  where agent_code = 'procurement';

commit;
