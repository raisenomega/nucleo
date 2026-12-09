-- FEATURE · Agente Web (vendedor_web) — Fase C: habilitar el canal del chat público.
-- SSOT: docs-nucleo/agente-chat.md.
--
-- El Edge `web-agent-chat` resuelve el tenant POR HOST y rate-limita llamando DIRECTAMENTE a
-- _landing_resolve_tenant y _landing_rl con la clave de SERVICE ROLE (del lado servidor, nunca en el
-- navegador). La migración 20260808000355 (side6) revocó el execute de ambas a public/anon/authenticated
-- como defensa en profundidad (anon no debe llamarlas directo; las RPC _public_* las invocan internamente
-- como owner vía SECURITY DEFINER). Ese revoke también dejó a service_role SIN execute directo, por lo que
-- el probe del widget devolvía enabled:false y el chat NO aparecía en el landing.
--
-- Se restituye el execute SOLO a service_role (no se re-expone a anon/authenticated: la superficie pública
-- no cambia). Ambas son SECURITY DEFINER de solo-lectura. Idempotente.
grant execute on function public._landing_resolve_tenant(text) to service_role;
grant execute on function public._landing_rl(text, integer) to service_role;
