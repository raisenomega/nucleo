-- ============================================================================
-- SEGURIDAD S4 (batch 2) · Cerrar las 5 funciones SECURITY INVOKER restantes — MODO QUIRÚRGICO.
--   Auditoría 12-vectores §F2. Cierra las 5 que el batch 1 difirió (eran INVOKER → se trazó cada
--   llamador antes de tocar). Superficie anon 25 → 20 (el piso: 15 públicas legítimas + 5 primitivas RLS).
--
-- TRAZA (en vivo, read-only, 2026-11-27) — una INVOKER corre con los privilegios del LLAMADOR,
--   así que el riesgo sería que una función anon-ejecutable INVOKER llame a estas 5. Resultado:
--   · _generic_order_terms_en / _generic_order_terms_es ← solo _default_form_terms (DEFINER, no-anon)
--   · _normalize_marketing_channel                       ← solo get_roi_by_channel  (DEFINER, no-anon)
--   · report_series_period                               ← solo get_report_series   (DEFINER, no-anon)
--   · get_fiscal_incentives                              ← sin llamador en BD; solo el Edge agent-chat
--     (tool de oficial_rentas, tools.ts:242) con el JWT del usuario = authenticated.
--   TODOS los llamadores en BD son DEFINER → la INVOKER corre como OWNER (no necesita grant); ninguno
--   es anon-ejecutable; el frontend no llama ninguna de las 5 directo. → revocar es seguro.
--
-- Idempotente. El dueño aplica (write a prod bloqueado para Claude).
-- ============================================================================

-- ── GRUPO A · internas (llamadas solo por DEFINER) — revoke, SIN grant ──────────────────────
revoke execute on function public._generic_order_terms_en() from public, anon;
revoke execute on function public._generic_order_terms_es() from public, anon;
revoke execute on function public._normalize_marketing_channel(p text) from public, anon;
revoke execute on function public.report_series_period(_tid uuid, _from date, _to date) from public, anon;

-- ── GRUPO B · tool de agente vía Edge (authenticated) — revoke + re-grant ───────────────────
revoke execute on function public.get_fiscal_incentives(p_jurisdiction text) from public, anon;
grant  execute on function public.get_fiscal_incentives(p_jurisdiction text) to authenticated, service_role;

-- VERIFICACIÓN (tras aplicar): anon_surface_count 25 → 20 (piso: públicas + primitivas RLS):
--   select public.run_sentinel_scan('app_audit');
