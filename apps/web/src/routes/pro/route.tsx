import { useEffect } from "react";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/pro")({ component: ProLayout });

// Capa de ruta del subárbol /pro. Cierra el hueco de bfcache: al restaurar desde el back-forward cache
// el navegador NO remonta React ni re-corre los guards, así que forzamos recarga para re-decidir con la sesión viva.
function ProLayout() {
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) window.location.reload(); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
  return <Outlet />;
}
