import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// Statement Minimal (ADN olsonkundig): panel sticky a pantalla completa con el "Quiénes somos" REAL del tenant. Queda
// FIJO y se monta encima del hero al bajar; la siguiente sección sube y lo tapa. Opaco a ancho completo. Monocromo.
export function MinimalStatement({ home }: { home: LandingHome | null }) {
  const { t, locale } = useI18n();
  const hero = home?.hero;
  const pick = (es: unknown, en: unknown) => (locale === "en" ? str(en) || str(es) : str(es));
  const rawT = pick(hero?.about_title, hero?.about_title_en); const rawB = pick(hero?.about_text, hero?.about_text_en);
  if (!rawT && !rawB) return null; // sin "Quiénes somos" real → no publicar copy de ejemplo (INFO-4)
  const title = rawT || t("lpAboutTitle");
  const body = rawB || t("lpAboutBody");
  return (
    <section id="about" className="sticky top-0 flex min-h-[100dvh] flex-col justify-center bg-[color:hsl(var(--lp-surface))] px-6 py-24 sm:px-10"
      style={{ borderTop: "1px solid hsl(var(--lp-fg) / 0.12)" }}>
      <div className="mx-auto w-full max-w-7xl">
        <FadeInUp>
          <h2 className="max-w-4xl text-3xl font-bold leading-tight tracking-tight text-[color:hsl(var(--lp-fg))] md:text-6xl">{title}</h2>
          <p className="mt-10 max-w-2xl whitespace-pre-line text-xl leading-relaxed text-[color:hsl(var(--lp-muted))]">{body}</p>
        </FadeInUp>
      </div>
    </section>
  );
}
