import { useI18n } from "@shared/i18n";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// Intro Corporativo (ADN Ritz "A True Sanctuary"): statement editorial centrado con el Quiénes somos real del
// tenant (pick ES/EN en el front), tipografía serif y mucho aire. Fallback i18n.
export function CorporativoIntro({ home }: { home: LandingHome | null }) {
  const { t, locale } = useI18n();
  const h = home?.hero;
  const pick = (es: unknown, en: unknown) => (locale === "en" ? str(en) || str(es) : str(es));
  const rawT = pick(h?.about_title, h?.about_title_en); const rawB = pick(h?.about_text, h?.about_text_en);
  if (!rawT && !rawB) return null; // sin "Quiénes somos" real → no publicar copy de ejemplo (INFO-4)
  const title = rawT || t("lpAboutTitle");
  const body = rawB || t("lpAboutBody");
  return (
    <section id="nosotros" className="mx-auto max-w-3xl scroll-mt-24 px-6 py-28 text-center">
      <span className="text-xs uppercase tracking-[0.3em] text-[color:hsl(var(--tenant-primary-hsl))]">{t("lpAboutNav")}</span>
      <h2 className="mt-6 font-serif text-3xl leading-tight tracking-wide text-[color:hsl(var(--lp-fg))] md:text-5xl">{title}</h2>
      <p className="mt-8 whitespace-pre-line text-lg leading-relaxed text-[color:hsl(var(--lp-muted))]">{body}</p>
    </section>
  );
}
