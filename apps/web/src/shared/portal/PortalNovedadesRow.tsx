import { PortalNovedadesCard } from "@shared/portal/PortalNovedadesCard";
import type { CatalogItem } from "@landing-public/domain/landing-catalog.types";

// Una fila Netflix = una categoría del tenant: título + carrusel horizontal (snap) de sus items.
export function PortalNovedadesRow({ title, items }: { title: string; items: CatalogItem[] }) {
  return (
    <section className="space-y-2">
      <h3 className="px-1 font-display text-sm font-bold text-foreground">{title}</h3>
      <div className="flex snap-x gap-3 overflow-x-auto pb-1">
        {items.map((i) => <PortalNovedadesCard key={i.id} item={i} />)}
      </div>
    </section>
  );
}
