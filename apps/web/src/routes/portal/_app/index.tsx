import { createFileRoute } from "@tanstack/react-router";
import { PortalPromoBanner } from "@shared/portal/PortalPromoBanner";
import { PortalQuickActions } from "@shared/portal/PortalQuickActions";
import { PortalNovedades } from "@shared/portal/PortalNovedades";

export const Route = createFileRoute("/portal/_app/")({ component: PortalHome });

// Inicio del cliente (DS-PORTAL R1): banner promocional + 3 accesos rápidos + novedades por categoría (Netflix).
function PortalHome() {
  return (
    <div className="space-y-5">
      <PortalPromoBanner />
      <PortalQuickActions />
      <PortalNovedades />
    </div>
  );
}
