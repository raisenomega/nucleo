import { CATEGORIAS } from "@shared/support/novedades/widgets/categorias";
import { PortalNovedadesCard } from "@shared/portal/PortalNovedadesCard";

// Novedades (DS R1): una sola línea de pósters en vivo (deportes/entretenimiento/ciencia/salud…),
// solo visual, pasando en carrusel horizontal. Reusa las categorías del Widget Hub.
export function PortalNovedades() {
  return (
    <div className="flex snap-x gap-3 overflow-x-auto pb-1">
      {CATEGORIAS.map((c) => <PortalNovedadesCard key={c.id} cat={c} />)}
    </div>
  );
}
