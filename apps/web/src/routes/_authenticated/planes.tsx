import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { PlanesPage } from "@admin/presentation/planes/PlanesPage";

export const Route = createFileRoute("/_authenticated/planes")({
  component: Planes,
  validateSearch: (s: Record<string, unknown>): { checkout?: string; setup_intent?: string; redirect_status?: string } => ({
    checkout: typeof s.checkout === "string" ? s.checkout : undefined,
    setup_intent: typeof s.setup_intent === "string" ? s.setup_intent : undefined,
    redirect_status: typeof s.redirect_status === "string" ? s.redirect_status : undefined,
  }),
});

// Página de Planes y precios de la plataforma. Gate granular por empleado/rol (módulo "planes").
function Planes() {
  const { can } = useModuleAccess();
  if (!can("planes", "view")) return <Navigate to="/dashboard" />;
  return <PlanesPage />;
}
