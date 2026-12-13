import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { ForenseShell } from "@forense/presentation/ForenseShell";

export const Route = createFileRoute("/_authenticated/forense")({ component: Forense });

// Sesión Equipo Forense (Optimizer Fiscal Forense). Gate por rol (módulo "forense", ceo/coo por defecto).
function Forense() {
  const { can } = useModuleAccess();
  if (!can("forense", "view")) return <Navigate to="/dashboard" />;
  return <ForenseShell />;
}
