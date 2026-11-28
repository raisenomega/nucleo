-- G14 / FORTRESS re-scan (HIGH, integridad de evidencia legal):
-- La policy `tsc_tenant` era ALL/{public} con sólo `tenant_id = current_tenant()`, así que
-- CUALQUIER miembro del tenant podía modificar o borrar la evidencia de contratos firmados
-- por PostgREST directo.
--
-- Fix: la evidencia firmada pasa a ser INMUTABLE desde el cliente. Sólo lectura para el staff
-- del tenant; sin policy de INSERT/UPDATE/DELETE para clientes.
--   - Altas: _issue_signed_contract (SECURITY DEFINER) -> salta RLS. Intacto.
--   - Servidor (contract-pdf-handler): usa service-role -> salta RLS. Intacto.
--   - Lectura pública por token: get_public_contract (SECURITY DEFINER, grant anon). Intacto.
-- relrowsecurity=true y el owner/DEFINER no está forzado (relforcerowsecurity=false), por eso
-- los caminos legítimos siguen funcionando.

begin;

drop policy if exists tsc_tenant on public.tenant_signed_contracts;

-- Lectura sólo para staff autenticado del tenant (anon lee por token vía get_public_contract).
create policy tsc_tenant_select on public.tenant_signed_contracts
  for select to authenticated
  using (tenant_id = current_tenant());

-- Sin policies de escritura a propósito: nadie modifica/borra la evidencia desde el cliente.

commit;
