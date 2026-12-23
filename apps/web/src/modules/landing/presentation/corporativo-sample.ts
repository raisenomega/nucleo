// Muestra del estilo "Corporativo": clona el sample Clásico (Aurora Studio) e inyecta imágenes generadas
// (concepto Aurora, servidas desde /public/landing-samples/aurora) en hero, productos, servicios y paquete.
// Solo alimenta el preview libre /landing-preview/corporativo; el tenant real usa sus propias fotos.
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import { CLASICO_SAMPLE } from "@landing/presentation/clasico-sample";

const IMG = (n: number) => `/landing-samples/aurora/aurora-${n}.jpg`;

export const CORPORATIVO_SAMPLE: LandingHome = {
  ...CLASICO_SAMPLE,
  hero: { ...CLASICO_SAMPLE.hero, hero_image_url: IMG(1), about_image_url: IMG(0) },
  featured_products: CLASICO_SAMPLE.featured_products.map((p, i) => ({ ...p, primary_image_url: IMG([2, 4, 5][i] ?? 2) })),
  featured_services: CLASICO_SAMPLE.featured_services.map((s, i) => ({ ...s, primary_image_url: IMG([3, 0][i] ?? 3) })),
  featured_packages: CLASICO_SAMPLE.featured_packages.map((k) => ({ ...k, primary_image_url: IMG(5) })),
};
