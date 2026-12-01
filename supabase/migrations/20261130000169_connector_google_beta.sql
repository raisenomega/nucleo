-- CONNECTOR HUB · Google Workspace — pasar a 'beta' (conectable). GW-Z1: conectar (OAuth) + respaldo crudo de
-- Google Calendar. Reutiliza el mismo motor. Z2 (reparto a Agenda) se mapea contra payloads reales. Idempotente.

update public.connector_catalog set name='Google Workspace', status='beta', updated_at=now() where key='google_workspace';
