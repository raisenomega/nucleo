import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import type { HomeServicePage } from "@landing-public/domain/landing-home.types";

const GRAD = "linear-gradient(145deg, hsl(var(--tenant-primary-hsl)), hsl(var(--tenant-accent-hsl)))";
const ROW = "flex flex-col items-center gap-10 md:flex-row md:gap-14";

// Sección de Páginas de servicio (compartida Clásico + Moderno): patrón "Quiénes somos" (foto cuadrada) ESPEJADO —
// foto a la izquierda, título + texto a la derecha. Un bloque por página; el bloque entero enlaza a la página
// dedicada. `hrefFor` (opcional) reescribe el destino (galería de estilos → preview de MUESTRA).
export function ServicePagesFeature({ pages, hrefFor }: { pages: HomeServicePage[]; hrefFor?: (slug: string) => string }) {
  const { t } = useI18n();
  const Block = ({ p }: { p: HomeServicePage }) => (
    <>
      <div className="w-full md:w-1/2">
        <div className="relative aspect-square w-full overflow-hidden rounded-[32px] border border-[color:var(--glass-border)] shadow-[var(--shadow-lg)]">
          {p.image_url
            ? <img src={p.image_url} alt={p.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            : <div className="absolute inset-0" style={{ background: GRAD }} aria-hidden />}
        </div>
      </div>
      <FadeInUp className="w-full md:w-1/2">
        {p.badge && <span className="inline-block rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "hsl(var(--tenant-accent-hsl))" }}>{p.badge}</span>}
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{p.title}</h2>
        {p.subtitle && <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-[color:hsl(var(--lp-muted))]">{p.subtitle}</p>}
        <span className="mt-6 inline-flex items-center gap-2 font-bold text-[color:hsl(var(--tenant-primary-hsl))]">{t("lpLearnMore")}<ArrowRight className="h-4 w-4" aria-hidden /></span>
      </FadeInUp>
    </>
  );
  return (
    <section id="service-pages" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-20">
      <div className="space-y-16 md:space-y-24">
        {pages.map((p) => hrefFor
          ? <a key={p.slug} href={hrefFor(p.slug)} className={ROW}><Block p={p} /></a>
          : <Link key={p.slug} to="/servicios/$slug" params={{ slug: p.slug }} className={ROW}><Block p={p} /></Link>)}
      </div>
    </section>
  );
}
