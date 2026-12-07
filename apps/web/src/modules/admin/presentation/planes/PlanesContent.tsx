import { PlanesPricing } from "./PlanesPricing";
import { PlanActualSection } from "./PlanActualSection";
import { PlanesSection } from "./PlanesSection";
import type { PlanesSectionKey } from "./planes-menu.data";

// Router del área central de /planes: mapea la sección seleccionada a su componente. Cada rebanada
// futura (facturación, datos fiscales, cuenta…) agrega UNA línea aquí. "planes" = pricing (default);
// el resto cae al placeholder de PlanesSection hasta que tenga su propia sección construida.
export function PlanesContent({ section }: { section: PlanesSectionKey }) {
  if (section === "planes") return <PlanesPricing />;
  if (section === "plan") return <PlanActualSection />;
  return <PlanesSection section={section} />;
}
