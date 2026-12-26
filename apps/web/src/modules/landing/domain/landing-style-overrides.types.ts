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

// Composición por defecto por estilo = lo que renderiza HOY (byte-equivalente). `about` nace OFF (decisión
// 2026-12-23): el tenant lo prende desde el editor por-estilo. Solo Clásico por ahora; cada otro estilo se
// agrega en su propia rebanada (R-M/R-Mi/R-B/R-Co).
export const DEFAULT_SECTIONS: Partial<Record<LandingStyle, SectionToggle[]>> = {
  clasico: [
    { key: "about", enabled: false },
    { key: "service_pages", enabled: false },
    { key: "categories", enabled: true },
    { key: "products", enabled: true },
    { key: "services", enabled: true },
    { key: "packages", enabled: true },
    { key: "testimonials", enabled: true },
    { key: "faqs", enabled: true },
  ],
  // Moderno: `products` = su carrusel (productos+servicios+paquetes) + franja CTA. `categories` nace OFF (nueva).
  moderno: [
    { key: "about", enabled: true },
    { key: "products", enabled: true },
    { key: "service_pages", enabled: false },
    { key: "categories", enabled: false },
    { key: "testimonials", enabled: true },
    { key: "faqs", enabled: true },
  ],
  // Minimal (olsonkundig): paneles a pantalla completa. Solo las secciones que el estilo renderiza hoy
  // (byte-equivalente): Statement "Quiénes somos" + paneles de productos + paneles de servicios, en ese orden.
  minimal: [
    { key: "about", enabled: true },
    { key: "products", enabled: true },
    { key: "services", enabled: true },
  ],
};

// Merge de secciones: preserva el override (orden+estado) y agrega las claves del DEFAULT que falten, nacidas OFF.
// Así una sección nueva aparece para tenants que ya personalizaron secciones, sin cambiar el render (OFF = no sale).
export function mergeSections(override: SectionToggle[], def: SectionToggle[]): SectionToggle[] {
  const have = new Set(override.map((x) => x.key));
  return [...override, ...def.filter((d) => !have.has(d.key)).map((d) => ({ key: d.key, enabled: false }))];
}

// Repo admin (lo consume el editor por-estilo, R-C1): lee/escribe el jsonb completo por RLS de tenant.
export interface ILandingStyleOverridesRepository {
  get(): Promise<StyleOverridesMap>;
  save(tenantId: string, map: StyleOverridesMap): Promise<Result>;
}
