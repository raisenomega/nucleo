import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { PlanesPage } from "@admin/presentation/planes/PlanesPage";

export const Route = createFileRoute("/_authenticated/planes")({
  component: Planes,
  validateSearch: (s: Record<string, unknown>): { checkout?: string } => ({ checkout: typeof s.checkout === "string" ? s.checkout : undefined }),
});

// Página de Planes y precios de la plataforma. Gate granular por empleado/rol (módulo "planes").
function Planes() {
  const { can } = useModuleAccess();
  if (!can("planes", "view")) return <Navigate to="/dashboard" />;
  return <PlanesPage />;
}
