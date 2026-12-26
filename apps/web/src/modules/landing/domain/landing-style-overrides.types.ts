// BC landing — overrides de la CAPA VISUAL por estilo (hero + fondo + secciones). Puro (sin infra).
// Se guardan en tenant_landing_config.style_overrides (jsonb, clave por estilo) y se mergean en el FRONT
// con la capa global (fallback). Shape camelCase = el que lee el helper resolve-style-layer. Ver
// docs-nucleo/ajustes_web.md.
import type { Result } from "@landing/domain/landing.types";
import type { LandingStyle } from "@landing/domain/landing-style.types";

// Secciones del núcleo que un estilo puede mostrar/ocultar/reordenar desde el editor por-estilo.
export type SectionKey = "about" | "service_pages" | "categories" | "products" | "services" | "packages" | "testimonials" | "faqs";

export interface SectionToggle { key: SectionKey; enabled: boolean }

// Hero editable por estilo (todo opcional; vacío = usa la capa global).
export interface StyleHeroOverride {
  title?: string; subtitle?: string; ctaLabel?: string; ctaType?: string; ctaHref?: string;
  imageUrl?: string; videoUrl?: string; titleEn?: string; subtitleEn?: string; ctaLabelEn?: string;
}

// Medio del hero (foto o video). Lo usan los estilos cuyo hero muestra una secuencia (ej. Moderno: acordeón de 5).
export interface HeroMediaItem { url: string; kind: "image" | "video" }

export interface StyleOverride {
  hero?: StyleHeroOverride;
  backgroundImageUrl?: string | null;
  sections?: SectionToggle[];
  heroMedia?: HeroMediaItem[];
}

export type StyleOverridesMap = Partial<Record<LandingStyle, StyleOverride>>;
export const STYLE_OVERRIDES_EMPTY: StyleOverridesMap = {};

// Composición por defecto por estilo = lo que renderiza HOY (byte-equivalente). `about` nace OFF en Clásico; cada
// estilo lista solo las secciones que su diseño renderiza. Se agrega uno por rebanada (R-M/R-Mi/R-B/R-Co).
const sec = (key: SectionKey, enabled: boolean): SectionToggle => ({ key, enabled });
export const DEFAULT_SECTIONS: Partial<Record<LandingStyle, SectionToggle[]>> = {
  clasico: [sec("about", false), sec("service_pages", false), sec("categories", true), sec("products", true), sec("services", true), sec("packages", true), sec("testimonials", true), sec("faqs", true)],
  // Moderno: `products` = carrusel (prod+serv+paq) + franja CTA. `categories` nace OFF.
  moderno: [sec("about", true), sec("products", true), sec("service_pages", false), sec("categories", false), sec("testimonials", true), sec("faqs", true)],
  // Minimal (olsonkundig): Statement "Quiénes somos" + paneles de productos + de servicios + FAQ nativo.
  minimal: [sec("about", true), sec("products", true), sec("services", true), sec("faqs", true)],
  // Boutique (normarchitects): about + catálogo filtrable (p/s/k = UN bloque, los toggles eligen tipos) + testimonios + FAQ.
  boutique: [sec("about", true), sec("products", true), sec("services", true), sec("packages", true), sec("testimonials", true), sec("faqs", true)],
  // Corporativo (Ritz): about (Intro) + bloques imagen+texto (products/services = UN bloque, + galería acoplada) + FAQs.
  corporativo: [sec("about", true), sec("products", true), sec("services", true), sec("faqs", true)],
};

// Merge de secciones: preserva el override (orden+estado) y agrega las claves del DEFAULT que falten, nacidas OFF.
// Así una sección nueva aparece para tenants que ya personalizaron secciones, sin cambiar el render (OFF = no sale).
// Deduplica el override por `key` (gana la primera aparición): un jsonb con claves repetidas renderizaría doble.
export function mergeSections(override: SectionToggle[], def: SectionToggle[]): SectionToggle[] {
  const seen = new Set<SectionKey>();
  const uniq: SectionToggle[] = [];
  for (const x of override) if (!seen.has(x.key)) { seen.add(x.key); uniq.push(x); }
  return [...uniq, ...def.filter((d) => !seen.has(d.key)).map((d) => ({ key: d.key, enabled: false }))];
}

// Repo admin (lo consume el editor por-estilo, R-C1): lee el jsonb completo por RLS de tenant y persiste UN estilo
// con read-fresh+merge (nunca pisa el mapa completo → sin clobber cross-estilo entre pestañas/sesiones).
export interface ILandingStyleOverridesRepository {
  get(): Promise<StyleOverridesMap>;
  saveStyle(tenantId: string, style: LandingStyle, override: StyleOverride): Promise<Result>;
}
