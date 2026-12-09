// news-feed · agrega varios RSS legales de Google News (del lado servidor → sin límite CORS), normaliza a
// {titular, fuente, url, fecha, categoría} y devuelve 12+ titulares relevantes en el idioma pedido (es/en).
// Legal: solo titular + fuente + enlace a la nota original (nunca el cuerpo). Caché en memoria 10 min por idioma.
// Auth por JWT (lo llama el panel vía supabase.functions.invoke); NO toca secretos ni BD de tenant.

import { corsHeaders } from "../_shared/cors.ts";
import { TOPICS, feedUrl, type Lang } from "./sources.ts";
import { parseFeed, dedupeSort, type Item } from "./parse.ts";

const TTL = 10 * 60 * 1000;
const cache = new Map<Lang, { at: number; items: Item[] }>();

async function build(lang: Lang): Promise<Item[]> {
  const hit = cache.get(lang);
  if (hit && Date.now() - hit.at < TTL) return hit.items;
  const feeds = await Promise.all(TOPICS.map(async (topic) => {
    try {
      const r = await fetch(feedUrl(topic, lang), { signal: AbortSignal.timeout(6000) });
      return r.ok ? parseFeed(await r.text(), topic) : [];
    } catch { return []; }
  }));
  const items = dedupeSort(feeds.flat(), 30);
  if (items.length) cache.set(lang, { at: Date.now(), items });
  return items;
}

Deno.serve(async (req) => {
  const cors = await corsHeaders(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const body = await req.json().catch(() => ({})) as { lang?: string };
  const lang: Lang = body.lang === "en" ? "en" : "es";
  const items = await build(lang);
  return new Response(JSON.stringify({ items }), { headers: { ...cors, "Content-Type": "application/json" } });
});
