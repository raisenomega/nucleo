import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import { MinimalGalleryItem } from "@landing-public/presentation/minimal/MinimalGalleryItem";
import type { MinimalItem } from "@landing-public/presentation/minimal/MinimalGalleryItem";

// Galería editorial del Minimal (ADN olsonkundig: carrusel horizontal de "proyectos"). Scroll-snap con flechas
// que desplazan. Items = productos + servicios destacados REALES del tenant. Monocromo + acento de marca en hover.
export function MinimalGallery({ items, heading }: { items: MinimalItem[]; heading: string }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  if (!items.length) return null;
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "rounded-full p-2 text-[color:hsl(var(--lp-fg))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]";
  return (
    <section id="gallery" className="scroll-mt-24 py-24">
      <div className="mx-auto mb-10 flex max-w-7xl items-end justify-between gap-4 px-6 sm:px-10">
        <FadeInUp>
          <h2 className="text-3xl font-bold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{heading}</h2>
        </FadeInUp>
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label={t("prev")} className={arrow} style={{ border: "1px solid hsl(var(--lp-fg) / 0.16)" }}>
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label={t("next")} className={arrow} style={{ border: "1px solid hsl(var(--lp-fg) / 0.16)" }}>
            <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
      <div ref={ref} className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 sm:px-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((it) => <MinimalGalleryItem key={it.id} item={it} />)}
      </div>
    </section>
  );
}
