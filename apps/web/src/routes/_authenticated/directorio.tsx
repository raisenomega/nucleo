import { createFileRoute, Outlet } from "@tanstack/react-router";

// DIR-2 · Layout de /directorio: solo monta el Outlet para que las sub-rutas
// (índice/grid, solicitudes, oportunidades, sala) puedan renderizar.
export const Route = createFileRoute("/_authenticated/directorio")({ component: DirectorioLayout });

function DirectorioLayout() {
  return <Outlet />;
}
