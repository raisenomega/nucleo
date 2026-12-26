import { Fragment, type ReactNode } from "react";
import { CorporativoNav } from "@landing-public/presentation/corporativo/CorporativoNav";
import { CorporativoHero } from "@landing-public/presentation/corporativo/CorporativoHero";
import { CorporativoConsulta } from "@landing-public/presentation/corporativo/CorporativoConsulta";
import { CorporativoIntro } from "@landing-public/presentation/corporativo/CorporativoIntro";
import { CorporativoBlocks } from "@landing-public/presentation/corporativo/CorporativoBlocks";
import { CorporativoGallery } from "@landing-public/presentation/corporativo/CorporativoGallery";
import { CorporativoFaq } from "@landing-public/presentation/corporativo/CorporativoFaq";
import { CorporativoContact } from "@landing-public/presentation/corporativo/CorporativoContact";
import { CorporativoFooter } from "@landing-public/presentation/corporativo/CorporativoFooter";
import { resolveStyleSections } from "@landing-public/domain/resolve-style-layer";
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
type BKind = "products" | "services";
const BLOCKS: BKind[] = ["products", "services"];

// Estilo "Corporativo" (ADN Ritz-Carlton): nav + hero + barra de consulta + [secciones de contenido] + contacto +
// footer. Las secciones (on/off+orden) vía resolveStyleSections (override o DEFAULT_SECTIONS.corporativo, byte-equiv).
// Los bloques imagen+texto son UN bloque (products/services eligen qué tipos entran) con la galería ACOPLADA detrás;
// about = Intro, faqs = FAQ. Nav/hero/consulta/contacto/footer son el andamiaje fijo.
export function CorporativoLanding({ home, brand }: { home: LandingHome | null; brand: PublicBrand }) {
  const hero = home?.hero ?? null;
  const secs = resolveStyleSections(home, "corporativo").filter((s) => s.enabled);
  const kinds = secs.map((s) => s.key).filter((k): k is BKind => BLOCKS.includes(k as BKind));
  // Hero y galería honran los toggles: solo imágenes de los tipos (products/services) habilitados en el editor.
  const POOL: Record<BKind, { primary_image_url: string | null }[]> = { products: home?.featured_products ?? [], services: home?.featured_services ?? [] };
  const itemImgs = kinds.flatMap((k) => POOL[k]).map((i) => i.primary_image_url).filter((u): u is string => !!u);
  const heroImg = str(hero?.hero_image_url);
  const heroImages = Array.from(new Set([heroImg, ...itemImgs].filter(Boolean))).slice(0, 6);
  const gallery = Array.from(new Set([...itemImgs, heroImg].filter(Boolean)));
  let blocksDone = false;
  const render = (key: string): ReactNode => {
    if (BLOCKS.includes(key as BKind)) {
      if (blocksDone || !kinds.length) return null;
      blocksDone = true;
      return <><CorporativoBlocks home={home} kinds={kinds} /><CorporativoGallery images={gallery} /></>;
    }
    if (key === "about") return <CorporativoIntro home={home} />;
    if (key === "faqs") return <CorporativoFaq items={home?.faqs_preview ?? []} />;
    return null;
  };
  return (
    <div className="lp-root lp-style-corporativo">
      <CorporativoNav brand={brand} />
      <CorporativoHero images={heroImages} title={str(hero?.hero_title) || brand.displayName} subtitle={str(hero?.hero_subtitle)} />
      <CorporativoConsulta home={home} />
      {secs.map((s) => <Fragment key={s.key}>{render(s.key)}</Fragment>)}
      <CorporativoContact brand={brand} />
      <CorporativoFooter brand={brand} tagline={(hero?.meta_description as string) ?? ""} />
    </div>
  );
}
