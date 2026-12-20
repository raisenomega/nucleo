import { useMemo } from "react";
import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import { CarouselTrack } from "@landing-public/presentation/moderno/carousel/CarouselTrack";
import { CarouselTabs } from "@landing-public/presentation/moderno/carousel/CarouselTabs";
import { useCarouselAuto } from "@landing-public/presentation/moderno/carousel/useCarouselAuto.hook";
import { buildSlides } from "@landing-public/presentation/moderno/carousel/carousel-slides";
import type { CarouselSlide } from "@landing-public/presentation/moderno/carousel/carousel-slides";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

// Productos / planes y precios del estilo Moderno como carrusel conectado (central expandida + peeks + auto-play).
// Reemplaza al bento grid; mismo LandingHome que el Clásico. Patrón 21st.dev inline-ado como NUESTRO, sin dep externa.
export function ModernoCarousel({ home }: { home: LandingHome | null }) {
  const { t } = useI18n();
  const slides = useMemo<CarouselSlide[]>(
    () => (home ? buildSlides(home, { quote: t("lpRequestQuote"), fromPrice: t("lpFromPrice") }) : []),
    [home, t],
  );
  const { active, progress, goTo, setHovered } = useCarouselAuto(slides.length);
  if (slides.length === 0) return null;
  return (
    <section className="mx-auto max-w-6xl px-6 py-20" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <FadeInUp className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{t("lpSectionProducts")}</h2>
      </FadeInUp>
      <CarouselTrack slides={slides} active={active} onPick={goTo} />
      <CarouselTabs slides={slides} active={active} progress={progress} onPick={goTo} />
    </section>
  );
}
