import { PlanesPricing } from "./PlanesPricing";
import { PlanActualSection } from "./PlanActualSection";
import { PlanesSection } from "./PlanesSection";
import type { PlanesSectionKey } from "./planes-menu.data";

// Router del área central de /planes: mapea la sección seleccionada a su componente. "planes" = pricing
// (default); "suscripcion" = Mi suscripción (dato real). "pago" y "facturacion" caen al placeholder de
// PlanesSection hasta que se construyan (requieren Stripe). Cada sección futura agrega UNA línea aquí.
export function PlanesContent({ section }: { section: PlanesSectionKey }) {
  if (section === "planes") return <PlanesPricing />;
  if (section === "suscripcion") return <PlanActualSection />;
  return <PlanesSection section={section} />;
}
