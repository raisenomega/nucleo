import { createFileRoute, Navigate } from "@tanstack/react-router";
import { CreditCard } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";

export const Route = createFileRoute("/_authenticated/planes")({ component: PlanesPage });

// Página de Planes y precios de la plataforma. Gate granular por empleado/rol (módulo "planes" en module-access).
// Primera rebanada: en blanco. El contenido real (catálogo de planes + precios) llega en una rebanada posterior.
function PlanesPage() {
  const { locale } = useI18n();
  const { can } = useModuleAccess();
  const es = locale === "es";
  if (!can("planes", "view")) return <Navigate to="/dashboard" />;
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="space-y-2">
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{es ? "Planes" : "Plans"}</h1>
        <p className="text-xs text-muted-foreground">{es ? "Planes y precios de la plataforma." : "Platform plans and pricing."}</p>
      </div>
      <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
        <CreditCard className="mx-auto h-8 w-8 text-muted-foreground" />
        <p className="mt-3 text-sm font-bold text-foreground">{es ? "Próximamente" : "Coming soon"}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {es ? "Aquí verás todos los planes y precios." : "All plans and pricing will show here."}
        </p>
      </div>
    </div>
  );
}
