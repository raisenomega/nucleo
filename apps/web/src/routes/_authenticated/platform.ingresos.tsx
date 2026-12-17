import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useSuperAdmin } from "@shared/hooks/useSuperAdmin";
import { PlatformIncomePage } from "@admin/presentation/PlatformIncomePage";

export const Route = createFileRoute("/_authenticated/platform/ingresos")({ component: Page });

function Page() {
  const { isSuperAdmin } = useSuperAdmin();
  if (!isSuperAdmin) return <Navigate to="/dashboard" />;
  return <PlatformIncomePage />;
}
