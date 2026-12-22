import { ArrowDownRight } from "lucide-react";
import { safeHref } from "@shared/lib/safe-href";
import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";

const CTA_HREF: Record<string, string> = { quote: "#contact", order: "#contact", contact: "#contact" };

// Hero Minimal (ADN olsonkundig): una declaración editorial a pantalla completa — nombre/tagline del tenant con
// muchísimo aire, y un link de texto con flecha (no botón relleno). Monocromo + acento de marca en el subrayado.
export function MinimalHero({ hero, displayName }: { hero: Record<string, unknown> | null; displayName: string }) {
  const { t } = useI18n();
  const title = (hero?.hero_title as string) || displayName;
  const subtitle = ((hero?.hero_subtitle as string) ?? "").trim();
  const ctaLabel = ((hero?.hero_cta_label as string) ?? "").trim() || t("lpFinalCtaLabel");
  const ctaType = (hero?.hero_cta_type as string) || "contact";
  const href = ctaType === "custom" ? safeHref((hero?.hero_cta_href as string) ?? "", "#contact") : (CTA_HREF[ctaType] || "#contact");
  return (
    <section id="top" className="mx-auto flex min-h-[92dvh] max-w-7xl flex-col justify-center px-6 py-20 sm:px-10">
      <FadeInUp>
        <h1 className="max-w-5xl text-[color:hsl(var(--lp-fg))]"
          style={{ fontSize: "var(--text-hero)", lineHeight: 1.02, letterSpacing: "-0.02em", fontWeight: 700 }}>{title}</h1>
        {subtitle && <p className="mt-8 max-w-2xl text-lg leading-relaxed text-[color:hsl(var(--lp-muted))] md:text-xl">{subtitle}</p>}
        <a href={href}
          className="group mt-12 inline-flex items-center gap-2 text-base font-bold uppercase tracking-[0.15em] text-[color:hsl(var(--lp-fg))] transition-colors hover:text-[color:hsl(var(--tenant-primary-hsl))]">
          <span className="pb-1" style={{ borderBottom: "2px solid hsl(var(--tenant-primary-hsl))" }}>{ctaLabel}</span>
          <ArrowDownRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden />
        </a>
      </FadeInUp>
    </section>
  );
}
