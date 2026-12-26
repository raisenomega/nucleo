import { Fragment, type ReactNode } from "react";
import { BoutiqueNav } from "@landing-public/presentation/boutique/BoutiqueNav";
import { BoutiqueHero } from "@landing-public/presentation/boutique/BoutiqueHero";
import type { BoutiqueSlide } from "@landing-public/presentation/boutique/BoutiqueHero";
import { BoutiqueAbout } from "@landing-public/presentation/boutique/BoutiqueAbout";
import { BoutiqueCatalog } from "@landing-public/presentation/boutique/BoutiqueCatalog";
import { BoutiqueTestimonials } from "@landing-public/presentation/boutique/BoutiqueTestimonials";
import { BoutiqueFaq } from "@landing-public/presentation/boutique/BoutiqueFaq";
import { BoutiqueFooter } from "@landing-public/presentation/boutique/BoutiqueFooter";
import { resolveStyleSections } from "@landing-public/domain/resolve-style-layer";
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

type CatKind = "products" | "services" | "packages";
const CATALOG: CatKind[] = ["products", "services", "packages"];

// Estilo "Boutique" (ADN normarchitects): galería editorial — nav + slider + Quiénes somos + catálogo filtrable +
// testimonios + FAQ + footer. Secciones (on/off+orden) vía resolveStyleSections (override o DEFAULT_SECTIONS.boutique).
// El catálogo es UN bloque: los toggles products/services/packages eligen qué tipos entran; se
// renderiza una vez en la posición del primer tipo activo.
export function BoutiqueLanding({ home, brand }: { home: LandingHome | null; brand: PublicBrand }) {
  const hero = home?.hero ?? null;
  const slides: BoutiqueSlide[] = [
    ...(home?.featured_products ?? []), ...(home?.featured_services ?? []), ...(home?.featured_packages ?? []),
  ].map((it) => ({ url: it.primary_image_url, name: it.name })).slice(0, 8);
  const secs = resolveStyleSections(home, "boutique").filter((s) => s.enabled);
  const kinds = secs.map((s) => s.key).filter((k): k is CatKind => CATALOG.includes(k as CatKind));
  let catalogDone = false;
  const render = (key: string): ReactNode => {
    if (CATALOG.includes(key as CatKind)) {
      if (catalogDone || !kinds.length) return null;
      catalogDone = true; return <BoutiqueCatalog home={home} kinds={kinds} />;
    }
    if (key === "about") return <BoutiqueAbout home={home} />;
    if (key === "testimonials") return <BoutiqueTestimonials items={home?.testimonials ?? []} />;
    if (key === "faqs") return <BoutiqueFaq faqs={home?.faqs_preview ?? []} />;
    return null;
  };
  return (
    <div className="lp-root lp-style-boutique">
      <BoutiqueNav brand={brand} />
      <BoutiqueHero slides={slides} />
      {secs.map((s) => <Fragment key={s.key}>{render(s.key)}</Fragment>)}
      <BoutiqueFooter brand={brand} tagline={(hero?.meta_description as string) ?? ""} />
    </div>
  );
}
