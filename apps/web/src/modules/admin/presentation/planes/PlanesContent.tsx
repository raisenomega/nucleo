import { PlanesPricing } from "./PlanesPricing";
import { PlanActualSection } from "./PlanActualSection";
import { PlanesPago } from "./PlanesPago";
import { PlanesFacturacion } from "./PlanesFacturacion";
import { PlanesSection } from "./PlanesSection";
import type { PlanesSectionKey } from "./planes-menu.data";

// Router del área central de /planes: mapea la sección seleccionada a su componente. "planes" = pricing
// (default); "suscripcion" = Mi suscripción (dato real); "pago" = método de pago (A1.1-A1.3);
// "facturacion" = facturas del plan + pagar (A1.4/R5.4b). Cada sección agrega UNA línea.
export function PlanesContent({ section }: { section: PlanesSectionKey }) {
  if (section === "planes") return <PlanesPricing />;
  if (section === "suscripcion") return <PlanActualSection />;
  if (section === "pago") return <PlanesPago />;
  if (section === "facturacion") return <PlanesFacturacion />;
  return <PlanesSection section={section} />;
}
