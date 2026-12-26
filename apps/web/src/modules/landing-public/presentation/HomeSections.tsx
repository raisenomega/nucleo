import { Fragment, type ReactNode } from "react";
import { CategoriesStrip } from "@landing-public/presentation/sections/CategoriesStrip";
import { FeaturedProducts } from "@landing-public/presentation/sections/FeaturedProducts";
import { FeaturedServices } from "@landing-public/presentation/sections/FeaturedServices";
import { FeaturedPackages } from "@landing-public/presentation/sections/FeaturedPackages";
import { ClasicoAbout } from "@landing-public/presentation/sections/ClasicoAbout";
import { ServicePagesFeature } from "@landing-public/presentation/sections/ServicePagesFeature";
import { TestimonialsBanner } from "@landing-public/presentation/testimonials/TestimonialsBanner";
import { FaqsPreview } from "@landing-public/presentation/sections/FaqsPreview";
import { resolveStyleSections } from "@landing-public/domain/resolve-style-layer";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

// Bloques debajo del hero. La lista de secciones + orden la resuelve resolveStyleSections (override por-estilo o
// DEFAULT del estilo = composición actual, byte-equivalente). Cada sección: render solo si enabled Y tiene contenido
// (skip-empty, como antes). El ancla #contact vive en ContactSection (PublicLandingRoot).
export function HomeSections({ home, style, servicePageHref }: { home: LandingHome | null; style: string; servicePageHref?: (slug: string) => string }) {
  if (!home) return null;
  const h = (home.hero ?? {}) as Record<string, string | null>;
  const render = (key: string): ReactNode => {
    switch (key) {
      case "about": return <ClasicoAbout home={home} />;
      case "service_pages": return (home.service_pages?.length ?? 0) > 0 ? <ServicePagesFeature pages={home.service_pages ?? []} hrefFor={servicePageHref} /> : null;
      case "categories": return home.categories.length > 0 ? <CategoriesStrip categories={home.categories} /> : null;
      case "products": return home.featured_products.length > 0 ? <FeaturedProducts products={home.featured_products} title={h.section_products_title} subtitle={h.section_products_subtitle} /> : null;
      case "services": return home.featured_services.length > 0 ? <FeaturedServices services={home.featured_services} title={h.section_services_title} subtitle={h.section_services_subtitle} /> : null;
      case "packages": return home.featured_packages.length > 0 ? <FeaturedPackages packages={home.featured_packages} title={h.section_packages_title} subtitle={h.section_packages_subtitle} /> : null;
      case "testimonials": return home.testimonials.length > 0 ? <TestimonialsBanner testimonials={home.testimonials} /> : null;
      case "faqs": return home.faqs_preview.length > 0 ? <FaqsPreview faqs={home.faqs_preview} /> : null;
      default: return null;
    }
  };
  return <>{resolveStyleSections(home, style).filter((s) => s.enabled).map((s) => <Fragment key={s.key}>{render(s.key)}</Fragment>)}</>;
}
