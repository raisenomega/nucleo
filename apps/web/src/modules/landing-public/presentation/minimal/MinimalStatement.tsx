import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// Statement Minimal (ADN olsonkundig): panel a pantalla completa con el "Quiénes somos" REAL del tenant como
// declaración editorial (pick ES/EN en el front; fallback i18n). Sin heading genérico. Monocromo, mucho aire.
export function MinimalStatement({ home }: { home: LandingHome | null }) {
  const { t, locale } = useI18n();
  const hero = home?.hero;
  const pick = (es: unknown, en: unknown) => (locale === "en" ? str(en) || str(es) : str(es));
  const title = pick(hero?.about_title, hero?.about_title_en) || t("lpAboutTitle");
  const body = pick(hero?.about_text, hero?.about_text_en) || t("lpAboutBody");
  return (
    <section id="about" className="mx-auto flex min-h-[100dvh] max-w-7xl flex-col justify-center px-6 py-24 sm:px-10"
      style={{ borderTop: "1px solid hsl(var(--lp-fg) / 0.12)" }}>
      <FadeInUp>
        <h2 className="max-w-4xl text-3xl font-bold leading-tight tracking-tight text-[color:hsl(var(--lp-fg))] md:text-6xl">{title}</h2>
        <p className="mt-10 max-w-2xl whitespace-pre-line text-xl leading-relaxed text-[color:hsl(var(--lp-muted))]">{body}</p>
      </FadeInUp>
    </section>
  );
}
