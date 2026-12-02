import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";

// Layout de /redes: gate del módulo + passthrough. Los hijos (índice = Correo corporativo, /redes/google = Workspace)
// rinden en este <Outlet />. Sin el layout con Outlet, los hijos no renderizan (patrón de inventory/accounting).
export const Route = createFileRoute("/_authenticated/redes")({ component: RedesLayout });

function RedesLayout() {
  const { can } = useModuleAccess();
  if (!can("redes", "view")) return <Navigate to="/dashboard" />;
  return <Outlet />;
}
