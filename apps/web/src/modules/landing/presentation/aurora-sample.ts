// Muestra Aurora COMPARTIDA por los previews de estilo: clona el sample Clásico (Aurora Studio) e inyecta
// las fotografías generadas (concepto Aurora, servidas desde /public/landing-samples/aurora) en hero, about,
// productos, servicios y paquete, para ver navegación y movimiento reales de cada estilo. Reparte las 6 fotos
// de modo que el carrusel/galería muestre imágenes distintas. Solo alimenta /landing-preview/<estilo>; el
// tenant real usa sus propias fotos.
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import { CLASICO_SAMPLE } from "@landing/presentation/clasico-sample";

const IMG = (n: number) => `/landing-samples/aurora/aurora-${n}.jpg`;

export const AURORA_SAMPLE: LandingHome = {
  ...CLASICO_SAMPLE,
  // Override propio de Moderno: enciende "Páginas de servicios" tras "quiénes somos" SOLO en la muestra (tenant real = OFF).
  hero: { ...CLASICO_SAMPLE.hero, hero_image_url: IMG(1), about_image_url: IMG(0), style_overrides: { moderno: { sections: [{ key: "about", enabled: true }, { key: "service_pages", enabled: true }, { key: "products", enabled: true }, { key: "categories", enabled: false }, { key: "testimonials", enabled: true }, { key: "faqs", enabled: true }] } } },
  service_pages: (CLASICO_SAMPLE.service_pages ?? []).map((p, i) => ({ ...p, image_url: IMG([2, 4, 5][i] ?? 2) })),
  featured_products: CLASICO_SAMPLE.featured_products.map((p, i) => ({ ...p, primary_image_url: IMG([5, 2, 4][i] ?? 2) })),
  featured_services: CLASICO_SAMPLE.featured_services.map((s, i) => ({ ...s, primary_image_url: IMG([3, 0][i] ?? 3) })),
  featured_packages: CLASICO_SAMPLE.featured_packages.map((k) => ({ ...k, primary_image_url: IMG(1) })),
};
