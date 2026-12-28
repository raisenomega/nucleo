import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useBfcacheReload } from "@shared/lib/useBfcacheReload";

export const Route = createFileRoute("/pro")({ component: ProLayout });

// Capa de ruta del subárbol /pro. Cierra el hueco de bfcache (back-forward cache) con useBfcacheReload.
function ProLayout() {
  useBfcacheReload();
  return <Outlet />;
}
