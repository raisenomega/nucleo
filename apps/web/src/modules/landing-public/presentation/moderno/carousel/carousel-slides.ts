import type { LandingHome } from "@landing-public/domain/landing-home.types";

// Slide del carrusel Moderno (productos/planes y precios), derivado del mismo LandingHome que usa el Clásico.
export interface CarouselSlide {
  id: string; name: string; priceLabel: string | null; description: string | null;
  badge: string | null; imageUrl: string | null; href: string; cta: string;
}
export interface SlideLabels { quote: string; fromPrice: string; }

const money = (n: number, c: string) =>
  `${c === "USD" ? "$" : ""}${n.toLocaleString("en-US")}${c !== "USD" ? ` ${c}` : ""}`;

export function buildSlides(home: LandingHome, labels: SlideLabels): CarouselSlide[] {
  const products = home.featured_products.map((p) => ({
    id: `p-${p.id}`, name: p.name, priceLabel: money(p.price, p.currency), description: p.short_description,
    badge: p.badge_label ?? null, imageUrl: p.primary_image_url, href: `/product/${p.slug}`, cta: p.cta_label || labels.quote,
  }));
  const services = home.featured_services.map((s) => ({
    id: `s-${s.id}`, name: s.name,
    priceLabel: s.price != null ? (s.pricing_type === "starting_from" ? labels.fromPrice.replace("{price}", money(s.price, "USD")) : money(s.price, "USD")) : null,
    description: s.short_description, badge: s.badge_label ?? null, imageUrl: s.primary_image_url, href: `/service/${s.slug}`, cta: s.cta_label || labels.quote,
  }));
  const packages = home.featured_packages.map((k) => ({
    id: `k-${k.id}`, name: k.name, priceLabel: money(k.price, k.currency), description: k.short_description,
    badge: k.badge_label, imageUrl: k.primary_image_url, href: `/package/${k.slug}`, cta: k.cta_label || labels.quote,
  }));
  return [...products, ...services, ...packages];
}
