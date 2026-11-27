-- FEATURE AI-BYOK · FIX de seguridad (cazado en validación de Capa 1).
-- get_tenant_ai_key devuelve el SECRETO descifrado → debe ser llamable SOLO por service_role (el Edge),
-- igual que get_stripe_secrets_for_webhook ({postgres, service_role}). Pero los default privileges de
-- Supabase le otorgaron `execute` a `authenticated` al crearse, y `revoke from public` no lo quita.
-- Sin esto, cualquier usuario autenticado podría leer la API key de IA de otro tenant. Revocar explícito.
revoke execute on function public.get_tenant_ai_key(uuid) from authenticated, anon;
