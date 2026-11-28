-- G14 / FORTRESS re-scan (HIGH, autorizacion-ausente):
-- `rex_sel` permitía a CUALQUIER miembro del tenant leer recruitment_exams, cuya columna
-- `questions` incluye las respuestas correctas (show_correct_answers / clave de evaluación).
-- Un empleado de campo podía así extraer la clave de los exámenes de selección.
--
-- Fix: la lectura directa de la tabla se acota a gestión con can_access_module('recruitment','view')
-- (true para ceo/superadmin/coo; false para operaciones/servicio). No rompe nada:
--   - rex_wr (ALL) ya da acceso completo a ceo/superadmin.
--   - Los candidatos reciben el examen SIN respuestas vía get_exam_for_applicant (SECURITY DEFINER).
--   - Altas/ediciones pasan por create_recruitment_exam / update_recruitment_exam (DEFINER).
-- RLS activo y no forzado (DEFINER/owner lo salta), así que los caminos legítimos siguen.

begin;

drop policy if exists rex_sel on public.recruitment_exams;
create policy rex_sel on public.recruitment_exams
  for select to authenticated
  using (
    tenant_id = current_tenant()
    and can_access_module('recruitment','view')
  );

commit;
