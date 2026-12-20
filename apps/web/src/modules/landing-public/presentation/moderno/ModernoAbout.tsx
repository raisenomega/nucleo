import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const GRAD = "linear-gradient(145deg, hsl(var(--tenant-primary-hsl)), hsl(var(--tenant-accent-hsl)))";

// Sección "Quiénes somos" del Moderno: texto a la izquierda + foto cuadrada a la derecha. Va entre el hero y
// Productos destacados. Contenido de EJEMPLO (i18n) por ahora; la imagen cae a un gradiente con los colores del
// tenant si no hay foto (usa hero_image o el primer producto). La edición propia del tenant = rebanada futura.
export function ModernoAbout({ home }: { home: LandingHome | null }) {
  const { t } = useI18n();
  const raw = home?.hero?.hero_image_url;
  const heroImg = typeof raw === "string" ? raw : null;
  const img = heroImg ?? home?.featured_products?.[0]?.primary_image_url ?? null;
  return (
    <section id="quienes-somos" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-20">
      <div className="flex flex-col items-center gap-10 md:flex-row md:gap-14">
        <FadeInUp className="w-full md:w-1/2">
          <h2 className="text-3xl font-extrabold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("lpAboutTitle")}</h2>
          <p className="mt-6 text-lg leading-relaxed text-[color:hsl(var(--lp-muted))]">{t("lpAboutBody")}</p>
        </FadeInUp>
        <div className="w-full md:w-1/2">
          <div className="relative aspect-square w-full overflow-hidden rounded-[32px] border border-[color:var(--glass-border)] shadow-[var(--shadow-lg)]">
            {img
              ? <img src={img} alt={t("lpAboutTitle")} className="absolute inset-0 h-full w-full object-cover" />
              : <div className="absolute inset-0" style={{ background: GRAD }} aria-hidden />}
          </div>
        </div>
      </div>
    </section>
  );
}
