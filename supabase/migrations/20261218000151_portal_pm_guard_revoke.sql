-- ============================================================================
-- SEC · portal_pm_guard(text) devuelve el secret key de Stripe del tenant como OUT
--   param. Tenía solo revoke de public/anon, pero Supabase otorga EXECUTE a
--   authenticated por defecto → cualquier usuario autenticado (incl. un cliente del
--   tenant con tarjeta) podía llamarlo con su propio pm y recibir el SECRETO del
--   tenant. Se revoca a authenticated. Es helper INTERNO: lo llaman funciones
--   SECURITY DEFINER (detach/set_default) que corren como owner → el revoke no las
--   rompe. Espejo del fix ya aplicado a platform_pm_guard (R5.4a, migr ..150).
-- ============================================================================
begin;
revoke all on function public.portal_pm_guard(text) from public, anon, authenticated;
commit;
