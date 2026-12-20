import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { canSeeCompanyValues } from "@admin/domain/module-access";
import { StrategicPlanPage } from "@admin/presentation/strategic-plan/StrategicPlanPage";

export const Route = createFileRoute("/_authenticated/company-values")({ component: CompanyValues });

// Valores de la empresa = Plan Estratégico en Una Página (OPSP), gobernanza Enterprise.
// TECHO DURO: oculto por URL salvo que el plan revele ≥1 sesión cv_* (can ya es techo por plan).
function CompanyValues() {
  const { can } = useModuleAccess();
  if (!canSeeCompanyValues(can)) return <Navigate to="/dashboard" />;
  return <StrategicPlanPage />;
}
