import { ArrowUpRight } from "lucide-react";

export type MinimalItem = { id: string; href: string; name: string; sub: string; imageUrl: string | null };

// Base OPACA obligatoria: el panel sticky debe tapar al de atrás; el tinte va encima de lp-surface sólido.
const GRAD = "linear-gradient(135deg, hsl(var(--lp-surface-elevated)), hsl(var(--tenant-primary-hsl) / 0.12)), hsl(var(--lp-surface))";
const OVER = "linear-gradient(to top, hsl(0 0% 0% / 0.55), hsl(0 0% 0% / 0) 55%)";

// Panel Minimal a pantalla completa (ADN olsonkundig): cada "proyecto" queda FIJO (sticky) y la siguiente sección
// sube y se monta encima al hacer scroll. Imagen full-bleed + texto editorial abajo; SIN heading. Sin foto → gradiente.
export function MinimalPanel({ item }: { item: MinimalItem }) {
  const img = item.imageUrl;
  return (
    <a href={item.href} className="group sticky top-0 flex min-h-[100dvh] items-end overflow-hidden">
      {img
        ? <img src={img} alt={item.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.04]" />
        : <div className="absolute inset-0" style={{ background: GRAD }} aria-hidden />}
      {img && <div className="absolute inset-0" style={{ background: OVER }} aria-hidden />}
      <div className="relative mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-6 pb-20 sm:px-10">
        <div>
          {item.sub && <p className={`text-sm uppercase tracking-[0.15em] ${img ? "text-white/80" : "text-[color:hsl(var(--lp-muted))]"}`}>{item.sub}</p>}
          <h3 className={`mt-3 text-4xl font-bold tracking-tight md:text-6xl ${img ? "text-white" : "text-[color:hsl(var(--lp-fg))]"}`}>{item.name}</h3>
        </div>
        <ArrowUpRight className={`mb-2 h-7 w-7 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 ${img ? "text-white" : "text-[color:hsl(var(--lp-fg))] group-hover:text-[color:hsl(var(--tenant-primary-hsl))]"}`} aria-hidden />
      </div>
    </a>
  );
}
