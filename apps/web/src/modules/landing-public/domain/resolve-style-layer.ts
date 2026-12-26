// Capa visual resuelta de un estilo: hero mergeado (el override pisa a la global SOLO si no-vacío). El override
// viaja en el blob `hero` del RPC (to_jsonb → hero.style_overrides), así que el merge se hace en el FRONT y NO
// se toca `_public_get_landing_home`. Fallback total: overrides vacío => salida idéntica a hoy. Puro (sin infra).
// Secciones y fondo se resuelven en rebanadas posteriores (R-C1/R-C2); ver docs-nucleo/ajustes_web.md.
import type { LandingHome } from "@landing-public/domain/landing-home.types";
import type { SectionToggle, HeroMediaItem } from "@landing/domain/landing-style-overrides.types";
import { DEFAULT_SECTIONS, mergeSections } from "@landing/domain/landing-style-overrides.types";

type Hero = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");

// clave del override (camelCase, ver StyleHeroOverride) -> clave en el blob hero global (snake_case).
const HERO_KEYS: Record<string, string> = {
  title: "hero_title", subtitle: "hero_subtitle", ctaLabel: "hero_cta_label", ctaType: "hero_cta_type",
  ctaHref: "hero_cta_href", imageUrl: "hero_image_url", videoUrl: "hero_video_url",
  titleEn: "hero_title_en", subtitleEn: "hero_subtitle_en", ctaLabelEn: "hero_cta_label_en",
};

function overrideFor(hero: Hero | null, style: string): Record<string, unknown> {
  const all = (hero?.style_overrides ?? null) as Record<string, unknown> | null;
  const o = all && typeof all === "object" ? all[style] : null;
  return o && typeof o === "object" ? (o as Record<string, unknown>) : {};
}

export function resolveStyleHero(hero: Hero | null, style: string): Hero {
  const oHero = (overrideFor(hero, style).hero ?? {}) as Record<string, unknown>;
  const merged: Hero = { ...(hero ?? {}) };
  for (const [k, blobKey] of Object.entries(HERO_KEYS)) {
    const v = str(oHero[k]).trim();
    if (v) merged[blobKey] = v;
  }
  return merged;
}

export function resolveStyleHome(home: LandingHome | null, style: string): LandingHome | null {
  if (!home) return home;
  return { ...home, hero: resolveStyleHero(home.hero as Hero | null, style) };
}

// Lista de secciones efectiva del estilo: el override por-estilo (si lo hay) manda; si no, el DEFAULT del estilo
// (= composición actual, byte-equivalente). El consumidor (HomeSections) renderiza solo las enabled, en ese orden.
export function resolveStyleSections(home: LandingHome | null, style: string): SectionToggle[] {
  const def = DEFAULT_SECTIONS[style as keyof typeof DEFAULT_SECTIONS] ?? DEFAULT_SECTIONS.clasico ?? [];
  const o = overrideFor(home?.hero as Hero | null, style);
  const raw = Array.isArray(o.sections) ? (o.sections as SectionToggle[]) : null;
  const ov = raw?.filter((x) => x && typeof x.key === "string" && typeof x.enabled === "boolean");
  // Override ausente, o presente pero sin NINGUNA entrada válida (array vacío o todas corruptas) => DEFAULT del
  // estilo. Sin el `length`, mergeSections([], def) forzaría todas las secciones a OFF = landing en blanco.
  if (!ov || ov.length === 0) return def;
  return mergeSections(ov, def);
}

// Medios propios del hero del estilo (foto/video), máx 5. Si el tenant no subió ninguno => [] y el estilo cae a su
// fuente por defecto (p.ej. Moderno deriva del catálogo). Valida shape antes de confiar en el jsonb guardado.
export function resolveStyleHeroMedia(home: LandingHome | null, style: string): HeroMediaItem[] {
  const o = overrideFor(home?.hero as Hero | null, style);
  const raw = Array.isArray(o.heroMedia) ? (o.heroMedia as HeroMediaItem[]) : [];
  return raw.filter((m) => m && typeof m.url === "string" && m.url.trim() !== "" && (m.kind === "image" || m.kind === "video")).slice(0, 5);
}

// Imagen de fondo del estilo (para el parallax translúcido donde el diseño lo use). Vacío => null => sin fondo.
export function resolveStyleBackground(home: LandingHome | null, style: string): string | null {
  const v = overrideFor(home?.hero as Hero | null, style).backgroundImageUrl;
  return typeof v === "string" && v.trim() !== "" ? v : null;
}
