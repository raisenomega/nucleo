import { Fragment, type ReactNode } from "react";
import { ModernoNav } from "@landing-public/presentation/moderno/ModernoNav";
import { ModernoHero } from "@landing-public/presentation/moderno/ModernoHero";
import { ModernoAbout } from "@landing-public/presentation/moderno/ModernoAbout";
import { ModernoCarousel } from "@landing-public/presentation/moderno/ModernoCarousel";
import { ModernoCategories } from "@landing-public/presentation/moderno/ModernoCategories";
import { ModernoPricingBand } from "@landing-public/presentation/moderno/ModernoPricingBand";
import { ModernoTestimonials } from "@landing-public/presentation/moderno/ModernoTestimonials";
import { ModernoFaq } from "@landing-public/presentation/moderno/ModernoFaq";
import { ModernoFooter } from "@landing-public/presentation/moderno/ModernoFooter";
import { ServicePagesFeature } from "@landing-public/presentation/sections/ServicePagesFeature";
import { ContactSection } from "@landing-public/presentation/sections/ContactSection";
import { resolveStyleSections, resolveStyleHeroMedia, resolveStyleBackground } from "@landing-public/domain/resolve-style-layer";
import type { ContactConfig } from "@landing-public/domain/contact-config.types";
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

// Estilo "Moderno": árbol propio sobre el mismo LandingHome/brand. Nav/Hero/Contacto/Footer fijos; el resto de
// secciones las controla el tenant por-estilo (on/off + orden) vía resolveStyleSections (DEFAULT = esto de hoy →
// byte-equivalente). `products` = carrusel (prod+serv+paq) + franja CTA. `categories` es nueva y nace OFF.
export function ModernoLanding({ home, brand, servicePageHref }: { home: LandingHome | null; brand: PublicBrand; servicePageHref?: (slug: string) => string }) {
  const hero = home?.hero ?? null;
  // Medios propios del hero (subidos por el tenant) ganan; si no hay, caen a los destacados del catálogo (lo de hoy).
  const custom = resolveStyleHeroMedia(home, "moderno");
  const panels = custom.length > 0
    ? custom.map((m, i) => ({ id: `hm-${i}`, title: "", imageUrl: m.kind === "image" ? m.url : null, videoUrl: m.kind === "video" ? m.url : null }))
    : [
        ...(home?.featured_products ?? []).map((p) => ({ id: `p-${p.id}`, title: p.name, imageUrl: p.primary_image_url })),
        ...(home?.featured_services ?? []).map((sv) => ({ id: `s-${sv.id}`, title: sv.name, imageUrl: sv.primary_image_url })),
        ...(home?.categories ?? []).map((c) => ({ id: `c-${c.id}`, title: c.name, imageUrl: c.image_url })),
      ].slice(0, 5);
  const render = (key: string): ReactNode => {
    switch (key) {
      case "about": return <ModernoAbout home={home} />;
      case "service_pages": return (home?.service_pages?.length ?? 0) > 0 ? <ServicePagesFeature pages={home?.service_pages ?? []} hrefFor={servicePageHref} /> : null;
      case "products": {
        // La franja CTA "Ver todos los productos" (/productos) solo si hay catálogo — mismo criterio que buildSlides
        // del carrusel (prod+serv+paq); sin esto quedaba huérfana en tenants sin catálogo (el carrusel ya se auto-oculta).
        const hasCatalog = (home?.featured_products?.length ?? 0) + (home?.featured_services?.length ?? 0) + (home?.featured_packages?.length ?? 0) > 0;
        return <><ModernoCarousel home={home} />{hasCatalog && <ModernoPricingBand />}</>;
      }
      case "categories": return <ModernoCategories categories={home?.categories ?? []} />;
      case "testimonials": return <ModernoTestimonials testimonials={home?.testimonials ?? []} />;
      case "faqs": return <ModernoFaq faqs={home?.faqs_preview ?? []} />;
      default: return null;
    }
  };
  // Fondo parallax translúcido (opcional, por-estilo). Capa fija (se mantiene al hacer scroll = parallax, robusto en
  // móvil) + scrim del color de superficie para legibilidad. Sin fondo => root opaco de siempre (byte-equivalente).
  const bg = resolveStyleBackground(home, "moderno");
  return (
    <div className={`lp-root lp-style-moderno min-h-screen${bg ? " isolate" : ""}`} style={bg ? { background: "transparent" } : undefined}>
      {bg && (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${bg}")` }} />
          <div className="absolute inset-0" style={{ background: "hsl(var(--lp-surface) / 0.72)" }} />
        </div>
      )}
      <ModernoNav displayName={brand.displayName} />
      <ModernoHero hero={hero} displayName={brand.displayName} panels={panels} />
      {resolveStyleSections(home, "moderno").filter((s) => s.enabled).map((s) => <Fragment key={s.key}>{render(s.key)}</Fragment>)}
      <ContactSection contactConfig={(hero?.contact_config ?? null) as ContactConfig | null} />
      <ModernoFooter brand={brand} tagline={(hero?.meta_description as string) ?? ""} />
    </div>
  );
}
