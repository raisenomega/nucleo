import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SessionProvider } from "@shared/providers/SessionProvider";
import { PublicBrandProvider } from "@landing-public/presentation/PublicBrandProvider";
import { useBfcacheReload } from "@shared/lib/useBfcacheReload";

export const Route = createFileRoute("/portal")({ component: PortalRoot });

// Layout raíz del portal: sesión (customer) + branding del tenant por hostname. Envuelve login/register y el área guardada.
// useBfcacheReload cierra el hueco de bfcache en todo el subárbol /portal (login/register/_app).
function PortalRoot() {
  useBfcacheReload();
  return (
    <SessionProvider>
      <PublicBrandProvider><Outlet /></PublicBrandProvider>
    </SessionProvider>
  );
}
