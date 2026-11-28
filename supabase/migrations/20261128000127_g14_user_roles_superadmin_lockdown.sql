-- G14 / FORTRESS re-scan (CRITICAL, autoescalada de privilegios):
-- Las policies de user_roles permitían a un CEO (is_ceo_or_above) escribir cualquier
-- valor de `role`, incluido 'superadmin', sobre su propia fila o la de otro miembro de
-- su tenant. Un CEO (o un founder auto-registrado que ya es ceo) podía así ascenderse a
-- superadmin por PostgREST directo.
--
-- Fix: sólo un superadmin existente puede crear, modificar o borrar una fila con
-- role='superadmin'. El resto de roles del tenant (ceo asigna coo/operaciones/servicio)
-- sigue igual. handle_new_user es SECURITY DEFINER (corre como owner, salta RLS), así que
-- el alta de founders NO se ve afectada. Hoy sólo existe 1 superadmin (el dueño).
--
-- Objeto-vivo antes del fix:
--   user_roles_insert  WITH CHECK (tenant_id = current_tenant() AND is_ceo_or_above())
--   user_roles_update  USING      (tenant_id = current_tenant() AND is_ceo_or_above())  [WITH CHECK nulo]
--   user_roles_delete  USING      (tenant_id = current_tenant() AND is_ceo_or_above())

begin;

drop policy if exists user_roles_insert on public.user_roles;
create policy user_roles_insert on public.user_roles
  for insert to authenticated
  with check (
    tenant_id = current_tenant()
    and is_ceo_or_above()
    and (role <> 'superadmin'::app_role or is_superadmin())
  );

drop policy if exists user_roles_update on public.user_roles;
create policy user_roles_update on public.user_roles
  for update to authenticated
  using (
    tenant_id = current_tenant()
    and is_ceo_or_above()
    and (role <> 'superadmin'::app_role or is_superadmin())
  )
  with check (
    tenant_id = current_tenant()
    and is_ceo_or_above()
    and (role <> 'superadmin'::app_role or is_superadmin())
  );

drop policy if exists user_roles_delete on public.user_roles;
create policy user_roles_delete on public.user_roles
  for delete to authenticated
  using (
    tenant_id = current_tenant()
    and is_ceo_or_above()
    and (role <> 'superadmin'::app_role or is_superadmin())
  );

commit;
