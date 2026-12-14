-- FF-6c.3b · Cierre REAL del leak del paywall. La migr ..238 revocó SELECT a nivel de COLUMNA, pero
-- authenticated/anon tienen SELECT a nivel de TABLA (default de Supabase), y ese gana sobre el revoke de
-- columna (has_column_privilege devolvía true). Fix: revocar el SELECT de TABLA y re-otorgar SOLO las
-- columnas no sensibles. Así package/provenance/ai_cost_usd quedan ilegibles por REST; su contenido pasa
-- únicamente por get_optimizer_package (SECURITY DEFINER, gateado por entitlement). La RLS de fila sigue.
revoke select on public.optimizer_runs from anon, authenticated;

grant select (id, tenant_id, period_month, status, created_at, updated_at)
  on public.optimizer_runs to authenticated;
