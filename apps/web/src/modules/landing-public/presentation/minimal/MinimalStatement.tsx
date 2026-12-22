import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// Bloque "statement" del Minimal (ADN olsonkundig): declaración editorial full-width con el "Quiénes somos"
// REAL del tenant (pick ES/EN en el front; fallback al ejemplo i18n). Mucho aire, hairline superior, dos columnas.
export function MinimalStatement({ home }: { home: LandingHome | null }) {
  const { t, locale } = useI18n();
  const hero = home?.hero;
  const pick = (es: unknown, en: unknown) => (locale === "en" ? str(en) || str(es) : str(es));
  const title = pick(hero?.about_title, hero?.about_title_en) || t("lpAboutTitle");
  const body = pick(hero?.about_text, hero?.about_text_en) || t("lpAboutBody");
  return (
    <section id="about" className="scroll-mt-24 py-24" style={{ borderTop: "1px solid hsl(var(--lp-fg) / 0.12)" }}>
      <div className="mx-auto grid max-w-7xl gap-8 px-6 sm:px-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
        <FadeInUp>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[color:hsl(var(--lp-muted))]">{t("lpAboutNav")}</p>
        </FadeInUp>
        <FadeInUp>
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{title}</h2>
          <p className="mt-8 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-[color:hsl(var(--lp-muted))]">{body}</p>
        </FadeInUp>
      </div>
    </section>
  );
}
