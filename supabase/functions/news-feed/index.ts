// news-feed · agrega RSS legales de medios (del lado servidor → sin límite CORS), normaliza a {titular, fuente,
// url, fecha, categoría, imagen, resumen} y devuelve 12+ titulares relevantes. Modo general por idioma (es/en)
// o modo periódico local por id (?paper). Legal: solo titular + fuente + miniatura + resumen corto + enlace.
// Caché en memoria 10 min por clave. Auth por JWT (lo llama el panel); NO toca secretos ni BD de tenant.

import { corsHeaders } from "../_shared/cors.ts";
import { FEEDS, PAPERS, CATEGORIES, type Lang, type Feed } from "./sources.ts";
import { parseFeed, dedupeSort, type Item } from "./parse.ts";

const TTL = 10 * 60 * 1000;
const cache = new Map<string, { at: number; items: Item[] }>();

async function build(key: string, feeds: Feed[]): Promise<Item[]> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.items;
  const all = await Promise.all(feeds.map(async (f) => {
    try {
      const r = await fetch(f.url, { signal: AbortSignal.timeout(6000), headers: { "user-agent": "Mozilla/5.0 (compatible; RSSReader/1.0)" } });
      return r.ok ? parseFeed(await r.text(), f) : [];
    } catch { return []; }
  }));
  const items = dedupeSort(all.flat(), 30);
  if (items.length) cache.set(key, { at: Date.now(), items });
  return items;
}

Deno.serve(async (req) => {
  const cors = await corsHeaders(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const body = await req.json().catch(() => ({})) as { lang?: string; paper?: string; category?: string };
  const lang: Lang = body.lang === "en" ? "en" : "es";
  let items: Item[] = [];
  if (body.paper) {
    const p = PAPERS[body.paper];
    if (p) items = await build(`paper:${body.paper}`, [{ url: p.url, source: p.source, category: "local" }]);
  } else if (body.category) {
    const feeds = CATEGORIES[body.category]?.[lang];
    if (feeds) items = await build(`cat:${body.category}:${lang}`, feeds);
  } else {
    items = await build(lang, FEEDS[lang]);
  }
  return new Response(JSON.stringify({ items }), { headers: { ...cors, "Content-Type": "application/json" } });
});
