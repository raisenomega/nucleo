-- ============================================================================
-- C1 · Defensa en profundidad: revoke explícito en platform_plans (anon, authenticated).
--   Hoy ya es default-deny por RLS sin policies, pero platform_addons (..110:29) tiene
--   el revoke explícito y platform_plans no → se empareja el patrón. El acceso real
--   sigue solo por RPC DEFINER superadmin / service_role del checkout. Idempotente.
-- ============================================================================
begin;
revoke all on public.platform_plans from anon, authenticated;
commit;
