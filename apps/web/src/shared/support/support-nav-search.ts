import type { TranslationKey } from "@shared/i18n";
import { NAV_DESTS, NAV_SUBS, NAV_SYNONYMS, type NavDest } from "@shared/support/support-nav-map";

export type NavHit = { key: TranslationKey; to: NavDest["to"]; group: TranslationKey; hint?: TranslationKey };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Páginas + destinos internos (chips/cards) en una sola lista; el interno lleva hint (paso dentro de la página).
type Target = NavHit & { mod?: string };
const TARGETS: Target[] = [
  ...NAV_DESTS.map((d): Target => ({ key: d.key, to: d.to, mod: d.mod, group: d.group })),
  ...NAV_SUBS.map((s): Target => ({ key: s.key, to: s.to, mod: s.mod, group: s.parent, hint: s.hint })),
];

// Matcher determinista (cero tokens): califica cada destino permitido por cuántos términos de la
// consulta aparecen en su etiqueta + sinónimos. Respeta permisos (can). Devuelve hasta 4 mejores.
export function searchNav(
  query: string,
  t: (k: TranslationKey) => string,
  can: (mod: string, perm?: "view") => boolean,
): NavHit[] {
  const terms = norm(query).split(/\s+/).filter((w) => w.length >= 3);
  if (terms.length === 0) return [];
  return TARGETS
    .filter((d) => !d.mod || can(d.mod, "view"))
    .map((d) => {
      const hay = norm(`${t(d.key)} ${(NAV_SYNONYMS[d.key] ?? []).join(" ")}`);
      const score = terms.reduce((acc, term) => acc + (hay.includes(term) ? 1 : 0), 0);
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => ({ key: x.d.key, to: x.d.to, group: x.d.group, hint: x.d.hint }));
}
