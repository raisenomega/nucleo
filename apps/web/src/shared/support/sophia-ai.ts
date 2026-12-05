import { supabase } from "@shared/lib/supabase";
import type { TranslationKey } from "@shared/i18n";
import { NAV_DESTS, NAV_SUBS } from "@shared/support/support-nav-map";
import type { NavHit } from "@shared/support/support-nav-search";

// Cerebro IA ACOTADO de Sophia (S3.5a): cuando el matcher determinista NO encuentra, consultamos la IA (Edge
// sandbox, sin datos ni tools) pasándole el mapa de navegación FILTRADO POR PERMISOS como contexto. Devuelve una
// guía breve + los destinos elegidos (validados contra el mismo set permitido → se renderizan como chips). La
// plataforma paga. Si la IA no está disponible o no resuelve, el llamador cae al ticket (fail-safe humano).
type Allowed = { key: TranslationKey; to: NavHit["to"]; group: TranslationKey; hint?: TranslationKey };

export async function sophiaAsk(
  query: string,
  t: (k: TranslationKey) => string,
  can: (mod: string, perm?: "view") => boolean,
  locale: string,
  role: string,
  history: { role: string; content: string }[],
): Promise<{ answer: string; hits: NavHit[]; kind: "nav" | "charla" | "human" } | null> {
  const targets: (Allowed & { mod?: string })[] = [
    ...NAV_DESTS.map((d) => ({ key: d.key, to: d.to, mod: d.mod, group: d.group })),
    ...NAV_SUBS.map((s) => ({ key: s.key, to: s.to, mod: s.mod, group: s.parent, hint: s.hint })),
  ];
  const allowed = targets.filter((d) => !d.mod || can(d.mod, "view"));
  const nav = allowed.map((d, i) => ({ id: String(i), label: t(d.key), to: d.to, hint: d.hint ? t(d.hint) : undefined, group: t(d.group) }));
  const { data, error } = await supabase.functions.invoke("agent-chat", { body: { report: "sophia_nav", text: query, locale, nav, role, history } });
  const d = data as { answer?: string; ids?: string[]; kind?: string; error?: string } | null;
  if (error || !d || d.error) return null;
  const ids = Array.isArray(d.ids) ? d.ids : [];
  const seen = new Set<string>();
  const hits: NavHit[] = [];
  for (const id of ids) {
    const a = allowed[Number(id)];
    if (!a || seen.has(id)) continue;
    seen.add(id);
    hits.push({ key: a.key, to: a.to, group: a.group, hint: a.hint });
  }
  const kind = d.kind === "nav" || d.kind === "human" ? d.kind : "charla";
  return { answer: typeof d.answer === "string" ? d.answer : "", hits, kind };
}
