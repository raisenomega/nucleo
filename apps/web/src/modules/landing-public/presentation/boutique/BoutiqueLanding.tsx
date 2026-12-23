import { BoutiqueNav } from "@landing-public/presentation/boutique/BoutiqueNav";
import { BoutiqueHero } from "@landing-public/presentation/boutique/BoutiqueHero";
import type { BoutiqueSlide } from "@landing-public/presentation/boutique/BoutiqueHero";
import { BoutiqueAbout } from "@landing-public/presentation/boutique/BoutiqueAbout";
import { BoutiqueCatalog } from "@landing-public/presentation/boutique/BoutiqueCatalog";
import { BoutiqueTestimonials } from "@landing-public/presentation/boutique/BoutiqueTestimonials";
import { BoutiqueFooter } from "@landing-public/presentation/boutique/BoutiqueFooter";
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

// Estilo "Boutique" (ADN normarchitects): galería editorial — nav persistente + slider de imágenes + Quiénes somos
// + catálogo filtrable + testimonios + footer. Mismo LandingHome/brand. Slider = hasta 8 ítems (foto o placa).
export function BoutiqueLanding({ home, brand }: { home: LandingHome | null; brand: PublicBrand }) {
  const hero = home?.hero ?? null;
  const slides: BoutiqueSlide[] = [
    ...(home?.featured_products ?? []),
    ...(home?.featured_services ?? []),
    ...(home?.featured_packages ?? []),
  ].map((it) => ({ url: it.primary_image_url, name: it.name })).slice(0, 8);
  return (
    <div className="lp-root lp-style-boutique">
      <BoutiqueNav brand={brand} />
      <BoutiqueHero slides={slides} />
      <BoutiqueAbout home={home} />
      <BoutiqueCatalog home={home} />
      <BoutiqueTestimonials items={home?.testimonials ?? []} />
      <BoutiqueFooter brand={brand} tagline={(hero?.meta_description as string) ?? ""} />
    </div>
  );
}
