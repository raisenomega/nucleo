import { ArrowUpRight } from "lucide-react";
import { m } from "@landing-public/motion/motion-loader";

// Card moderna reutilizable (producto/servicio/paquete): rounded-3xl, borde sutil, hover-lift, badge opcional.
// Patrón Magic UI (card con glow al hover) inline-ado como nuestro — sin dependencia externa.
export interface ModernoCardProps { name: string; desc: string | null; priceLabel: string | null; badge?: string | null; href: string; cta: string; }

export function ModernoCard({ name, desc, priceLabel, badge, href, cta }: ModernoCardProps) {
  return (
    <m.a href={href} whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[color:var(--glass-border)] bg-[color:hsl(var(--lp-surface-elevated))] p-6 shadow-[var(--shadow-md)]">
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-40"
        style={{ background: "hsl(var(--tenant-primary-hsl))" }} aria-hidden />
      <div className="relative">
        {badge && <span className="mb-3 inline-block rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "hsl(var(--tenant-accent-hsl))" }}>{badge}</span>}
        <h3 className="text-xl font-bold leading-tight text-[color:hsl(var(--lp-fg))]">{name}</h3>
        {desc && <p className="mt-2 line-clamp-3 text-sm text-[color:hsl(var(--lp-muted))]">{desc}</p>}
      </div>
      <div className="relative mt-6 flex items-center justify-between">
        {priceLabel && <span className="text-lg font-extrabold text-[color:hsl(var(--lp-fg))]">{priceLabel}</span>}
        <span className="inline-flex items-center gap-1 text-sm font-bold" style={{ color: "hsl(var(--tenant-primary-hsl))" }}>
          {cta}<ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </span>
      </div>
    </m.a>
  );
}
