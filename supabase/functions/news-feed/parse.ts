import type { Feed } from "./sources.ts";

export type Item = { title: string; source: string; url: string; date: string; category: string; image: string; summary: string };

const tag = (xml: string, name: string): string =>
  xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1] ?? "";

// Decodifica entidades HTML (incluye &amp; de las URLs de imagen de Guardian, que si no rompen la firma).
const decode = (s: string): string => s
  .replace(/&amp;/g, "&").replace(/&#38;/g, "&")
  .replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&quot;/g, '"')
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

// Texto limpio: quita CDATA, DECODIFICA entidades, luego quita etiquetas (orden clave) y colapsa espacios.
const clean = (s: string): string => decode(s.replace(/<!\[CDATA\[|\]\]>/g, ""))
  .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// Miniatura: media:content más GRANDE (Guardian da varias por ancho) · media:thumbnail (BBC) · enclosure · img.
function imageOf(b: string): string {
  const mc = [...b.matchAll(/<media:content[^>]*\burl="([^"]+)"[^>]*>/gi)];
  if (mc.length) {
    let best = "", bw = -1;
    for (const m of mc) {
      const w = Number(m[0].match(/width="(\d+)"/i)?.[1] ?? "0");
      if (w >= bw) { bw = w; best = m[1] ?? ""; }
    }
    if (best) return best;
  }
  return b.match(/<media:thumbnail[^>]*url="([^"]+)"/i)?.[1]
    ?? b.match(/<enclosure[^>]*url="([^"]+)"[^>]*type="image/i)?.[1]
    ?? b.match(/<img[^>]*src="([^"]+)"/i)?.[1] ?? "";
}

// LEY de moderación del Hub: nunca horóscopo/apuestas/tarot/lotería/casino (se descartan de cualquier feed).
const BLOCK = /hor[óo]scopo|horoscope|tarot|apuesta|casino|loter[íi]a/i;

// Parsea un RSS 2.0 (BBC/Guardian/NPR/CNN/France24): titular, enlace real, fecha, miniatura y resumen corto.
export function parseFeed(xml: string, feed: Feed): Item[] {
  const items: Item[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1] ?? "";
    const title = clean(tag(b, "title"));
    const url = clean(tag(b, "link"));
    if (!title || !url || BLOCK.test(title)) continue;
    items.push({ title, source: feed.source, url, date: clean(tag(b, "pubDate")), category: feed.category, image: decode(imageOf(b)), summary: clean(tag(b, "description")).slice(0, 600) });
  }
  return items;
}

// Quita duplicados por titular, ordena por fecha (más nuevo primero) y recorta al tope.
export function dedupeSort(items: Item[], cap: number): Item[] {
  const seen = new Set<string>();
  const out = items.filter((i) => { const k = i.title.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  out.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  return out.slice(0, cap);
}
