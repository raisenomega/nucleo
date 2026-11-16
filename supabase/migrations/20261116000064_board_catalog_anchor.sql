-- ============================================================================
-- MESA COLECTIVA · Ancla de catálogo para los hilos guardados
--   agent_sessions.agent_code Y agent_folders.agent_code tienen FK a
--   agents_catalog(code). Sin una fila 'mesa_colectiva' en el catálogo, el INSERT
--   de board_start_session (migr 63) falla por la FK y el hilo NO persiste.
--   Insertamos una fila ANCLA con active=false → satisface la FK pero NUNCA aparece
--   como agente seleccionable (supabaseAgentCatalogRepository.list filtra active=true;
--   agent_entitlements no la lista; agent_start_turn la sigue rechazando por diseño).
--   mesa='operaciones' (CHECK), el resto cae a defaults. Idempotente.
-- ============================================================================

begin;

insert into public.agents_catalog (code, name_es, name_en, mesa, description_es, active, sort_order)
values ('mesa_colectiva', 'Mesa Colectiva', 'Collective Board', 'operaciones',
  'Pizarrón colectivo A2A. No es un agente seleccionable (active=false): existe para anclar los hilos y carpetas guardados de la Mesa Colectiva.',
  false, 999)
on conflict (code) do nothing;

commit;

-- ROLLBACK: delete from public.agents_catalog where code = 'mesa_colectiva';
