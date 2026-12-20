import { ModernoNav } from "@landing-public/presentation/moderno/ModernoNav";
import { ModernoHero } from "@landing-public/presentation/moderno/ModernoHero";
import { ModernoAbout } from "@landing-public/presentation/moderno/ModernoAbout";
import { ModernoCarousel } from "@landing-public/presentation/moderno/ModernoCarousel";
import { ModernoPricingBand } from "@landing-public/presentation/moderno/ModernoPricingBand";
import { ModernoTestimonials } from "@landing-public/presentation/moderno/ModernoTestimonials";
import { ModernoFaq } from "@landing-public/presentation/moderno/ModernoFaq";
import { ModernoFooter } from "@landing-public/presentation/moderno/ModernoFooter";
import { ContactSection } from "@landing-public/presentation/sections/ContactSection";
import type { ContactConfig } from "@landing-public/domain/contact-config.types";
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

// Estilo "Moderno": árbol propio alimentado por el mismo LandingHome/brand que el Clásico. Conmutado por
// landing_style en PublicLandingRoot y reutilizado por el preview libre. Patrones Magic UI/React Bits inline.
export function ModernoLanding({ home, brand }: { home: LandingHome | null; brand: PublicBrand }) {
  const hero = home?.hero ?? null;
  const panels = [
    ...(home?.featured_products ?? []).map((p) => ({ id: `p-${p.id}`, title: p.name, imageUrl: p.primary_image_url })),
    ...(home?.featured_services ?? []).map((s) => ({ id: `s-${s.id}`, title: s.name, imageUrl: s.primary_image_url })),
    ...(home?.categories ?? []).map((c) => ({ id: `c-${c.id}`, title: c.name, imageUrl: c.image_url })),
  ].slice(0, 5);
  return (
    <div className="lp-root lp-style-moderno min-h-screen">
      <ModernoNav displayName={brand.displayName} />
      <ModernoHero hero={hero} displayName={brand.displayName} panels={panels} />
      <ModernoAbout home={home} />
      <ModernoCarousel home={home} />
      <ModernoPricingBand />
      <ModernoTestimonials testimonials={home?.testimonials ?? []} />
      <ModernoFaq faqs={home?.faqs_preview ?? []} />
      <ContactSection contactConfig={(hero?.contact_config ?? null) as ContactConfig | null} />
      <ModernoFooter brand={brand} tagline={(hero?.meta_description as string) ?? ""} />
    </div>
  );
}
