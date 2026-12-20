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
    <section className="relative mx-auto flex min-h-[100dvh] max-w-7xl items-center px-6 py-12">
      <div className="flex w-full flex-col items-center justify-between gap-12 md:flex-row md:gap-8">
        <FadeInUp className="w-full text-center md:w-1/2 md:text-left">
          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-[color:hsl(var(--lp-fg))] md:text-6xl lg:text-7xl">{title}</h1>
          {subtitle && <p className="mx-auto mt-6 max-w-xl text-lg text-[color:hsl(var(--lp-muted))] md:mx-0 md:text-xl">{subtitle}</p>}
          {ctaLabel && (
            <a href={href} className="mt-8 inline-flex items-center gap-2 rounded-lg px-8 py-4 text-lg font-bold text-white shadow-[var(--shadow-lg)]" style={{ background: "hsl(var(--tenant-primary-hsl))" }}>
              {ctaLabel}<ArrowRight className="h-5 w-5" aria-hidden />
            </a>
          )}
        </FadeInUp>
        <div className="h-[clamp(360px,72vh,660px)] w-full md:w-1/2">
          <ModernoAccordion items={panels} />
        </div>
      </div>
    </section>
  );
}
