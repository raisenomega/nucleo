import { useI18n } from "@shared/i18n";
import { SectionHeading } from "@landing-public/presentation/sections/SectionHeading";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const GRAD = "linear-gradient(145deg, hsl(var(--tenant-primary-hsl)), hsl(var(--tenant-accent-hsl)))";
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// "Quiénes somos" nativo del Clásico: título (SectionHeading) + texto a la izquierda y foto cuadrada a la derecha,
// con los tokens del Clásico (text-foreground/muted). Mismo dato que Moderno (home.hero.about_*; viaja en el RPC).
// HomeSections solo lo monta cuando su sección está enabled (nace OFF), así que ningún sitio vivo cambia solo.
export function ClasicoAbout({ home }: { home: LandingHome | null }) {
  const { t, locale } = useI18n();
  const hero = home?.hero as Record<string, unknown> | undefined;
  const pick = (es: unknown, en: unknown) => (locale === "en" ? str(en) || str(es) : str(es));
  const rawT = pick(hero?.about_title, hero?.about_title_en); const rawB = pick(hero?.about_text, hero?.about_text_en);
  if (!rawT && !rawB) return null; // sin "Quiénes somos" real → no publicar copy de ejemplo (INFO-4)
  const title = rawT || t("lpAboutTitle");
  const body = rawB || t("lpAboutBody");
  const img = str(hero?.about_image_url) || str(hero?.hero_image_url) || home?.featured_products?.[0]?.primary_image_url || null;
  return (
    <section id="quienes-somos" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-12">
      <SectionHeading title={title} subtitle={null} />
      <div className="mt-6 flex flex-col items-center gap-8 md:flex-row md:gap-12">
        <p className="w-full whitespace-pre-line text-lg leading-relaxed text-muted-foreground md:w-1/2">{body}</p>
        <div className="w-full md:w-1/2">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border">
            {img
              ? <img src={img} alt={title} className="absolute inset-0 h-full w-full object-cover" />
              : <div className="absolute inset-0" style={{ background: GRAD }} aria-hidden />}
          </div>
        </div>
      </div>
    </section>
  );
}
