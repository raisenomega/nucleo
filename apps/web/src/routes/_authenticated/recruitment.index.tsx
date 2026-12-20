import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useRoleGate } from "@shared/hooks/useRoleGate";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { planRevelaNav } from "@admin/domain/plan-modules";
import { RecruitmentPage } from "@hr/presentation/RecruitmentPage";

export const Route = createFileRoute("/_authenticated/recruitment/")({ component: Page });

// Reclutamiento (RRHH, Pro): techo duro por plan + rol coo+ (= is_ceo_or_above en el backend).
function Page() {
  const { canEdit } = useRoleGate();
  const { plan } = useModuleAccess();
  if (!planRevelaNav("hr", plan)) return <Navigate to="/dashboard" />;
  if (!canEdit("coo")) return <Navigate to="/dashboard" />;
  return <RecruitmentPage />;
}
