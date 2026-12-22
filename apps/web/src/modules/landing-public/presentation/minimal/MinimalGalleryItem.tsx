import { ArrowUpRight } from "lucide-react";

export type MinimalItem = { id: string; href: string; name: string; sub: string; imageUrl: string | null };

const GRAD = "linear-gradient(135deg, hsl(var(--lp-surface-elevated)), hsl(var(--tenant-primary-hsl) / 0.10))";

// Tile editorial de la galería Minimal (ADN olsonkundig: "proyecto"): imagen grande + título + sublínea +
// flecha. Monocromo; el color de marca entra solo en hover (título + flecha). Fallback a gradiente si no hay foto.
export function MinimalGalleryItem({ item }: { item: MinimalItem }) {
  return (
    <a href={item.href} className="group block w-[78vw] shrink-0 snap-start sm:w-[44vw] lg:w-[30vw]">
      <div className="relative aspect-[4/5] w-full overflow-hidden" style={{ borderBottom: "1px solid hsl(var(--lp-fg) / 0.14)" }}>
        {item.imageUrl
          ? <img src={item.imageUrl} alt={item.name}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
          : <div className="absolute inset-0" style={{ background: GRAD }} aria-hidden />}
      </div>
      <div className="flex items-start justify-between gap-3 pt-4">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-[color:hsl(var(--lp-fg))] transition-colors group-hover:text-[color:hsl(var(--tenant-primary-hsl))]">{item.name}</h3>
          {item.sub && <p className="mt-1 text-sm uppercase tracking-[0.12em] text-[color:hsl(var(--lp-muted))]">{item.sub}</p>}
        </div>
        <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[color:hsl(var(--lp-muted))] transition-colors group-hover:text-[color:hsl(var(--tenant-primary-hsl))]" aria-hidden />
      </div>
    </a>
  );
}
