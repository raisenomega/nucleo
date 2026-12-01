-- CONNECTOR HUB · Zoho unificado (Books + CRM en UN conector, decisión del dueño: una conexión OAuth trae ambos).
-- Renombra 'zoho' a "Zoho · Books + CRM" (beta = conectable) y retira la card separada 'zoho_crm' (se fusiona). Idempotente.

update public.connector_catalog set name='Zoho · Books + CRM', status='beta', category='accounting', sort=40, updated_at=now() where key='zoho';
delete from public.connector_catalog where key='zoho_crm';
