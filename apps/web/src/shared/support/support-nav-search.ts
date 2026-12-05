import type { TranslationKey } from "@shared/i18n";
import { NAV_DESTS, NAV_SUBS, NAV_SYNONYMS, type NavDest } from "@shared/support/support-nav-map";

export type NavHit = { key: TranslationKey; to: NavDest["to"]; group: TranslationKey; hint?: TranslationKey };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Stopwords: palabras de charla/función que NO son destino (evitan chips por token suelto). Sin "empresa"/"tiempo".
const STOP = new Set(["que", "como", "cuando", "cuanto", "donde", "para", "por", "con", "los", "las", "una", "unos",
  "unas", "este", "esta", "esto", "esos", "esas", "ese", "esa", "pero", "mas", "muy", "ser", "sino", "tienes", "tiene",
  "llevas", "quiero", "quieres", "puedo", "puedes", "hola", "gracias", "favor", "necesito", "busco", "porque", "ver", "del"]);

// Páginas + destinos internos (chips/cards) en una sola lista; el interno lleva hint (paso dentro de la página).
type Target = NavHit & { mod?: string };
const TARGETS: Target[] = [
  ...NAV_DESTS.map((d): Target => ({ key: d.key, to: d.to, mod: d.mod, group: d.group })),
  ...NAV_SUBS.map((s): Target => ({ key: s.key, to: s.to, mod: s.mod, group: s.parent, hint: s.hint })),
];

// Matcher determinista (cero tokens): califica cada destino permitido por cuántos términos de la consulta
// aparecen en su etiqueta + sinónimos. SOLO match SÓLIDO: ≥2 términos, o consulta corta (≤2) que matchea
// todos. Si no, no devuelve chips (adiós basura por token suelto). Respeta permisos. Hasta 3 mejores.
export function searchNav(
  query: string,
  t: (k: TranslationKey) => string,
  can: (mod: string, perm?: "view") => boolean,
): NavHit[] {
  const terms = norm(query).split(/\s+/).filter((w) => w.length >= 3 && !STOP.has(w));
  const n = terms.length;
  if (n === 0) return [];
  return TARGETS
    .filter((d) => !d.mod || can(d.mod, "view"))
    .map((d) => {
      const hay = norm(`${t(d.key)} ${(NAV_SYNONYMS[d.key] ?? []).join(" ")}`);
      const score = terms.reduce((acc, term) => acc + (hay.includes(term) ? 1 : 0), 0);
      return { d, score };
    })
    .filter((x) => x.score >= 2 || (n <= 2 && x.score === n))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => ({ key: x.d.key, to: x.d.to, group: x.d.group, hint: x.d.hint }));
}
