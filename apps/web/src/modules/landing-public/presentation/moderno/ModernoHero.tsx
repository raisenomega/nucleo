import { ArrowRight } from "lucide-react";
import { safeHref } from "@shared/lib/safe-href";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import { ModernoAccordion } from "@landing-public/presentation/moderno/ModernoAccordion";
import type { AccordionPanel } from "@landing-public/presentation/moderno/ModernoAccordion";

const CTA_HREF: Record<string, string> = { quote: "#contact", order: "#contact", contact: "#contact" };

// Hero moderno (split, patrón 21st.dev): texto a la izquierda (título/subtítulo/CTA del config del tenant) +
// acordeón de imágenes interactivo a la derecha (destacados reales del tenant). Respeta light/dark vía tokens lp.
export function ModernoHero({ hero, displayName, panels }: { hero: Record<string, unknown> | null; displayName: string; panels: AccordionPanel[] }) {
  const title = (hero?.hero_title as string) || displayName;
  const subtitle = ((hero?.hero_subtitle as string) ?? "").trim();
  const ctaLabel = ((hero?.hero_cta_label as string) ?? "").trim();
  const ctaType = (hero?.hero_cta_type as string) || "contact";
  const href = ctaType === "custom" ? safeHref((hero?.hero_cta_href as string) ?? "", "#contact") : (CTA_HREF[ctaType] || "#contact");
  return (
    <section className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <div className="flex flex-col items-center justify-between gap-12 md:flex-row">
        <FadeInUp className="w-full text-center md:w-1/2 md:text-left">
          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-[color:hsl(var(--lp-fg))] md:text-6xl">{title}</h1>
          {subtitle && <p className="mx-auto mt-6 max-w-xl text-lg text-[color:hsl(var(--lp-muted))] md:mx-0">{subtitle}</p>}
          {ctaLabel && (
            <a href={href} className="mt-8 inline-flex items-center gap-2 rounded-lg px-8 py-3 font-bold text-white shadow-[var(--shadow-lg)]" style={{ background: "hsl(var(--tenant-primary-hsl))" }}>
              {ctaLabel}<ArrowRight className="h-5 w-5" aria-hidden />
            </a>
          )}
        </FadeInUp>
        <div className="w-full md:w-1/2">
          <ModernoAccordion items={panels} />
        </div>
      </div>
    </section>
  );
}
