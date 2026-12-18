import { PlanesPricing } from "./PlanesPricing";
import { PlanActualSection } from "./PlanActualSection";
import { PlanesPago } from "./PlanesPago";
import { PlanesSection } from "./PlanesSection";
import type { PlanesSectionKey } from "./planes-menu.data";

// Router del área central de /planes: mapea la sección seleccionada a su componente. "planes" = pricing
// (default); "suscripcion" = Mi suscripción (dato real); "pago" = método de pago del tenant (R5.4a).
// "facturacion" cae al placeholder de PlanesSection hasta que se construya. Cada sección agrega UNA línea.
export function PlanesContent({ section }: { section: PlanesSectionKey }) {
  if (section === "planes") return <PlanesPricing />;
  if (section === "suscripcion") return <PlanActualSection />;
  if (section === "pago") return <PlanesPago />;
  return <PlanesSection section={section} />;
}
