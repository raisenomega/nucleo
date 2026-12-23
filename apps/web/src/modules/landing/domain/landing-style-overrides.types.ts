// BC landing — overrides de la CAPA VISUAL por estilo (hero + fondo + secciones). Puro (sin infra).
// Se guardan en tenant_landing_config.style_overrides (jsonb, clave por estilo) y se mergean en el FRONT
// con la capa global (fallback). Shape camelCase = el que lee el helper resolve-style-layer. Ver
// docs-nucleo/ajustes_web.md.
import type { Result } from "@landing/domain/landing.types";
import type { LandingStyle } from "@landing/domain/landing-style.types";

// Secciones del núcleo que un estilo puede mostrar/ocultar/reordenar desde el editor por-estilo.
export type SectionKey = "about" | "categories" | "products" | "services" | "packages" | "testimonials" | "faqs";

export interface SectionToggle { key: SectionKey; enabled: boolean }

// Hero editable por estilo (todo opcional; vacío = usa la capa global).
export interface StyleHeroOverride {
  title?: string; subtitle?: string; ctaLabel?: string; ctaType?: string; ctaHref?: string;
  imageUrl?: string; videoUrl?: string; titleEn?: string; subtitleEn?: string; ctaLabelEn?: string;
}

export interface StyleOverride {
  hero?: StyleHeroOverride;
  backgroundImageUrl?: string | null;
  sections?: SectionToggle[];
}

export type StyleOverridesMap = Partial<Record<LandingStyle, StyleOverride>>;
export const STYLE_OVERRIDES_EMPTY: StyleOverridesMap = {};

// Repo admin (lo consume el editor por-estilo, R-C1): lee/escribe el jsonb completo por RLS de tenant.
export interface ILandingStyleOverridesRepository {
  get(): Promise<StyleOverridesMap>;
  save(tenantId: string, map: StyleOverridesMap): Promise<Result>;
}
