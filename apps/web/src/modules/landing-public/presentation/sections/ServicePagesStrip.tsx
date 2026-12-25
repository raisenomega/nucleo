import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { GlassCard } from "@landing-public/primitives/GlassCard";
import { SectionHeading } from "@landing-public/presentation/sections/SectionHeading";
import type { HomeServicePage } from "@landing-public/domain/landing-home.types";

// Sección del home: tarjetas de las páginas de servicio del tenant (link a /servicios/$slug). Visible/orden por estilo.
// `hrefFor` (opcional) reescribe el destino → lo usa la galería de estilos para apuntar al preview de MUESTRA.
export function ServicePagesStrip({ pages, title, subtitle, hrefFor }: { pages: HomeServicePage[]; title?: string | null; subtitle?: string | null; hrefFor?: (slug: string) => string }) {
  const { t } = useI18n();
  const Card = ({ p }: { p: HomeServicePage }) => (
    <GlassCard elevation="md" padding="sm" className="relative flex h-full flex-col">
      {p.badge && <span className="absolute right-3 top-3 z-10 rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ background: "hsl(var(--tenant-accent-hsl))" }}>{p.badge}</span>}
      <div className="mb-3 aspect-[4/5] w-full overflow-hidden rounded-lg bg-[color:hsl(var(--lp-muted))]/10">
        {p.image_url && <img src={p.image_url} alt={p.title} loading="lazy" className="h-full w-full object-cover" />}
      </div>
      <h3 className="font-bold">{p.title}</h3>
      {p.subtitle && <p className="mt-1 text-sm text-[color:hsl(var(--lp-muted))] line-clamp-2">{p.subtitle}</p>}
    </GlassCard>
  );
  return (
    <section id="service-pages" className="mx-auto max-w-7xl px-6 py-12">
      <SectionHeading title={title || t("lpSectionServicePages")} subtitle={subtitle} center />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((p) => hrefFor
          ? <a key={p.slug} href={hrefFor(p.slug)} className="block"><Card p={p} /></a>
          : <Link key={p.slug} to="/servicios/$slug" params={{ slug: p.slug }} className="block"><Card p={p} /></Link>)}
      </div>
    </section>
  );
}
