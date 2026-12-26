import { Fragment, type ReactNode } from "react";
import { MinimalNav } from "@landing-public/presentation/minimal/MinimalNav";
import { MinimalHero } from "@landing-public/presentation/minimal/MinimalHero";
import { MinimalStatement } from "@landing-public/presentation/minimal/MinimalStatement";
import { MinimalPanel } from "@landing-public/presentation/minimal/MinimalPanel";
import type { MinimalItem } from "@landing-public/presentation/minimal/MinimalPanel";
import { MinimalFaq } from "@landing-public/presentation/minimal/MinimalFaq";
import { MinimalFooter } from "@landing-public/presentation/minimal/MinimalFooter";
import { resolveStyleSections } from "@landing-public/domain/resolve-style-layer";
import { formatPrice } from "@landing-public/utils/format-price";
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

const sub = (price: number | null | undefined, currency: string | undefined, fallback: string | null | undefined) =>
  formatPrice(price, currency) || (fallback ?? "").trim();

// Estilo "Minimal" (ADN olsonkundig): hero + secuencia de paneles a PANTALLA COMPLETA, sin headings genéricos ni
// sección de contacto; el contacto vive en el footer sticky que se revela al final. El contenido va en z-10 opaco
// por encima del footer (z-0) para el efecto de revelado. Las secciones (on/off+orden) las resuelve resolveStyleSections
// (override por-estilo o DEFAULT_SECTIONS.minimal): Statement + productos + servicios + FAQ nativo.
export function MinimalLanding({ home, brand }: { home: LandingHome | null; brand: PublicBrand }) {
  const hero = home?.hero ?? null;
  const products: MinimalItem[] = (home?.featured_products ?? []).map((p) => ({ id: `p-${p.id}`, href: `/product/${p.slug}`, name: p.name, sub: sub(p.price, p.currency, p.short_description), imageUrl: p.primary_image_url }));
  const services: MinimalItem[] = (home?.featured_services ?? []).map((s) => ({ id: `s-${s.id}`, href: `/service/${s.slug}`, name: s.name, sub: sub(s.price, undefined, s.short_description), imageUrl: s.primary_image_url }));
  const render = (key: string): ReactNode => {
    switch (key) {
      case "about": return <MinimalStatement home={home} />;
      case "products": return products.map((it) => <MinimalPanel key={it.id} item={it} />);
      case "services": return services.map((it) => <MinimalPanel key={it.id} item={it} />);
      case "faqs": return <MinimalFaq faqs={home?.faqs_preview ?? []} />;
      default: return null;
    }
  };
  return (
    <div className="lp-root lp-style-minimal">
      <MinimalNav displayName={brand.displayName} />
      <div className="relative z-10" style={{ background: "hsl(var(--lp-surface))" }}>
        <MinimalHero hero={hero} displayName={brand.displayName} />
        {resolveStyleSections(home, "minimal").filter((s) => s.enabled).map((s) => <Fragment key={s.key}>{render(s.key)}</Fragment>)}
      </div>
      <MinimalFooter brand={brand} tagline={(hero?.meta_description as string) ?? ""} />
    </div>
  );
}
