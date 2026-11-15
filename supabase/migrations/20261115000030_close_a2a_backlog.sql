-- A2A (ask_agent) · cierre del backlog del COO Virtual.
-- Diagnóstico: el "unknown_tool" del 14-nov era LAG DE DEPLOY — el Edge vivo era anterior al PR #78
-- (13-nov) que cableó ask_agent + ORCHESTRATABLE. El redeploy del Edge lo resolvió; verificado EN VIVO
-- (el COO consultó cfo_virtual + collector, trajo dato real de cada uno y sintetizó el cruce).
-- El "(sin respuesta)" se robustece en el Edge (askAgent: 3 rondas de tools + 1 ronda final SIN tools
-- que obliga a sintetizar). Cierra las 5 filas de coo_virtual (unknown_tool + sin-respuesta).

update public.agent_backlog set status='solucionado', resolved_at=now(), updated_at=now()
where status in ('pendiente','en_revision') and agent_code='coo_virtual'
  and (title ilike '%ask_agent%' or title ilike '%unknown_tool%'
       or title ilike '%no responden%' or title ilike '%no responde%');
