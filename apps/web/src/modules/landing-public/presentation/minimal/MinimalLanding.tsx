import { useI18n } from "@shared/i18n";
import { MinimalNav } from "@landing-public/presentation/minimal/MinimalNav";
import { MinimalHero } from "@landing-public/presentation/minimal/MinimalHero";
import { MinimalStatement } from "@landing-public/presentation/minimal/MinimalStatement";
import { MinimalGallery } from "@landing-public/presentation/minimal/MinimalGallery";
import { MinimalFooter } from "@landing-public/presentation/minimal/MinimalFooter";
import type { MinimalItem } from "@landing-public/presentation/minimal/MinimalGalleryItem";
import { ContactSection } from "@landing-public/presentation/sections/ContactSection";
import { formatPrice } from "@landing-public/utils/format-price";
import type { ContactConfig } from "@landing-public/domain/contact-config.types";
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const sub = (price: number | null | undefined, currency: string | undefined, fallback: string | null | undefined) =>
  formatPrice(price, currency) || (fallback ?? "").trim();

// Estilo "Minimal" (ADN olsonkundig): editorial monocromo + acento de marca. Árbol propio alimentado por el
// MISMO LandingHome/brand que los demás estilos. Conmutado por landing_style en PublicLandingRoot + preview.
export function MinimalLanding({ home, brand }: { home: LandingHome | null; brand: PublicBrand }) {
  const { t } = useI18n();
  const hero = home?.hero ?? null;
  const items: MinimalItem[] = [
    ...(home?.featured_products ?? []).map((p) => ({ id: `p-${p.id}`, href: `/product/${p.slug}`, name: p.name, sub: sub(p.price, p.currency, p.short_description), imageUrl: p.primary_image_url })),
    ...(home?.featured_services ?? []).map((s) => ({ id: `s-${s.id}`, href: `/service/${s.slug}`, name: s.name, sub: sub(s.price, undefined, s.short_description), imageUrl: s.primary_image_url })),
  ];
  return (
    <div className="lp-root lp-style-minimal min-h-screen">
      <MinimalNav displayName={brand.displayName} />
      <MinimalHero hero={hero} displayName={brand.displayName} />
      <MinimalStatement home={home} />
      <MinimalGallery items={items} heading={t("lpSectionProducts")} />
      <ContactSection contactConfig={(hero?.contact_config ?? null) as ContactConfig | null} />
      <MinimalFooter brand={brand} tagline={(hero?.meta_description as string) ?? ""} />
    </div>
  );
}
