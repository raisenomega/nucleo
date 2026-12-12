-- STRIPE-GLOBAL R6c — Drop físico de las columnas legado tenants.stripe_* (plataforma). SSOT: docs-nucleo/STRIPE-GLOBAL-NUCLEO.md (R6c).
-- El dueño aplica.
--
-- AUDITORIA DE SEGURIDAD (read-only, en vivo, previa al drop): cero riesgo.
--   - creds_solo_legado = 0 (ningún tenant con secret/webhook/publishable SOLO en el legado -> no se pierde nada).
--   - stripe_enabled/publishable/secret_vault/webhook_vault/connect_account = 0 filas con dato; solo stripe_test_mode
--     tenía 4 flags booleanos, superados por tenant_payment_config.stripe_test_mode.
--   - vistas=0, políticas RLS=0, deps estructurales (índices/constraints/defaults/generated)=0, triggers=0.
--   - frontend: la única lectura es la salida del RPC _public_resolve_tenant_by_host (ya repuntado en R6b), no la columna.
-- Fuente viva única: tenant_payment_config. Esto es limpieza: elimina columnas muertas ya deprecadas (R6b).

alter table public.tenants drop column if exists stripe_enabled;
alter table public.tenants drop column if exists stripe_test_mode;
alter table public.tenants drop column if exists stripe_publishable_key;
alter table public.tenants drop column if exists stripe_secret_key_vault_name;
alter table public.tenants drop column if exists stripe_webhook_secret_vault_name;
alter table public.tenants drop column if exists stripe_connect_account_id;
