import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { planRevelaNav } from "@admin/domain/plan-modules";
import { OnboardingPage } from "@hr/presentation/OnboardingPage";

export const Route = createFileRoute("/_authenticated/onboarding")({ component: Page });

// Onboarding (RRHH, Pro). TECHO DURO: oculto por URL a planes sin RRHH (ej. Starter).
function Page() {
  const { plan } = useModuleAccess();
  if (!planRevelaNav("hr", plan)) return <Navigate to="/dashboard" />;
  return <OnboardingPage />;
}
