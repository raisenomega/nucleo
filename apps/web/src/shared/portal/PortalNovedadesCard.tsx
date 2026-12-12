import { formatCurrency } from "@shared/lib/format";
import type { CatalogItem } from "@landing-public/domain/landing-catalog.types";

// Póster estilo Netflix (una card del carrusel): imagen + nombre + precio. Clic → catálogo.
export function PortalNovedadesCard({ item }: { item: CatalogItem }) {
  return (
    <a href="/catalog" className="group w-36 shrink-0 snap-start overflow-hidden rounded-xl border border-border bg-card">
      <div className="aspect-[3/4] w-full overflow-hidden bg-secondary">
        {item.primary_image_url
          ? <img src={item.primary_image_url} alt={item.name} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
          : <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5 text-3xl font-bold text-primary">{item.name.charAt(0)}</div>}
      </div>
      <div className="space-y-1 p-2.5">
        <p className="line-clamp-2 text-xs font-semibold leading-tight text-foreground">{item.name}</p>
        {item.price != null && <p className="text-xs font-bold text-primary">{formatCurrency(item.price)}</p>}
      </div>
    </a>
  );
}
