import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const GRAD = "linear-gradient(145deg, hsl(var(--tenant-primary-hsl)), hsl(var(--tenant-accent-hsl)))";

// Sección "Quiénes somos" del Moderno: texto a la izquierda + foto cuadrada a la derecha. Va entre el hero y
// Productos destacados. Contenido de EJEMPLO (i18n) por ahora; la imagen cae a un gradiente con los colores del
// tenant si no hay foto (usa hero_image o el primer producto). La edición propia del tenant = rebanada futura.
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function ModernoAbout({ home }: { home: LandingHome | null }) {
  const { t, locale } = useI18n();
  const hero = home?.hero;
  const pick = (es: unknown, en: unknown) => (locale === "en" ? str(en) || str(es) : str(es));
  const rawT = pick(hero?.about_title, hero?.about_title_en); const rawB = pick(hero?.about_text, hero?.about_text_en);
  if (!rawT && !rawB) return null; // sin "Quiénes somos" real → no publicar copy de ejemplo (INFO-4)
  const title = rawT || t("lpAboutTitle");
  const body = rawB || t("lpAboutBody");
  const img = str(hero?.about_image_url) || str(hero?.hero_image_url) || home?.featured_products?.[0]?.primary_image_url || null;
  return (
    <section id="quienes-somos" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-20">
      <div className="flex flex-col items-center gap-10 md:flex-row md:gap-14">
        <FadeInUp className="w-full md:w-1/2">
          <h2 className="text-3xl font-extrabold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{title}</h2>
          <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-[color:hsl(var(--lp-muted))]">{body}</p>
        </FadeInUp>
        <div className="w-full md:w-1/2">
          <div className="relative aspect-square w-full overflow-hidden rounded-[32px] border border-[color:var(--glass-border)] shadow-[var(--shadow-lg)]">
            {img
              ? <img src={img} alt={title} className="absolute inset-0 h-full w-full object-cover" />
              : <div className="absolute inset-0" style={{ background: GRAD }} aria-hidden />}
          </div>
        </div>
      </div>
    </section>
  );
}
