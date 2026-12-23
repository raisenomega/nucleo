import { CorporativoNav } from "@landing-public/presentation/corporativo/CorporativoNav";
import { CorporativoHero } from "@landing-public/presentation/corporativo/CorporativoHero";
import { CorporativoConsulta } from "@landing-public/presentation/corporativo/CorporativoConsulta";
import { CorporativoIntro } from "@landing-public/presentation/corporativo/CorporativoIntro";
import { CorporativoBlocks } from "@landing-public/presentation/corporativo/CorporativoBlocks";
import { CorporativoGallery } from "@landing-public/presentation/corporativo/CorporativoGallery";
import { CorporativoFaq } from "@landing-public/presentation/corporativo/CorporativoFaq";
import { CorporativoContact } from "@landing-public/presentation/corporativo/CorporativoContact";
import { CorporativoFooter } from "@landing-public/presentation/corporativo/CorporativoFooter";
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// Estilo "Corporativo" (ADN Ritz-Carlton): hotel/lujo editorial — nav dos niveles + hero carrusel + barra de
// consulta + statement + bloques imagen+texto alternados + galería + FAQ + contacto + footer. Mismo LandingHome/brand.
export function CorporativoLanding({ home, brand }: { home: LandingHome | null; brand: PublicBrand }) {
  const hero = home?.hero ?? null;
  const itemImgs = [
    ...(home?.featured_products ?? []),
    ...(home?.featured_services ?? []),
    ...(home?.featured_packages ?? []),
  ].map((i) => i.primary_image_url).filter((u): u is string => !!u);
  const heroImg = str(hero?.hero_image_url);
  const heroImages = Array.from(new Set([heroImg, ...itemImgs].filter(Boolean))).slice(0, 6);
  const gallery = Array.from(new Set([...itemImgs, heroImg].filter(Boolean)));
  return (
    <div className="lp-root lp-style-corporativo">
      <CorporativoNav brand={brand} />
      <CorporativoHero images={heroImages} title={str(hero?.hero_title) || brand.displayName} subtitle={str(hero?.hero_subtitle)} />
      <CorporativoConsulta home={home} />
      <CorporativoIntro home={home} />
      <CorporativoBlocks home={home} />
      <CorporativoGallery images={gallery} />
      <CorporativoFaq items={home?.faqs_preview ?? []} />
      <CorporativoContact brand={brand} />
      <CorporativoFooter brand={brand} tagline={(hero?.meta_description as string) ?? ""} />
    </div>
  );
}
