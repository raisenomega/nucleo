import type { Feed } from "./sources.ts";

export type Item = { title: string; source: string; url: string; date: string; category: string; image: string; summary: string };

const tag = (xml: string, name: string): string =>
  xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1] ?? "";

const attr = (xml: string, re: RegExp): string => xml.match(re)?.[1] ?? "";

const clean = (s: string): string => s
  .replace(/<!\[CDATA\[|\]\]>/g, "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&apos;/g, "'")
  .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/\s+/g, " ").trim();

// Miniatura: media:thumbnail (BBC) · media:content (Guardian/France24) · enclosure imagen · <img> embebido.
function imageOf(b: string): string {
  return attr(b, /<media:thumbnail[^>]*url="([^"]+)"/i)
    || attr(b, /<media:content[^>]*url="([^"]+)"[^>]*(?:medium="image"|type="image)/i)
    || attr(b, /<media:content[^>]*url="([^"]+)"/i)
    || attr(b, /<enclosure[^>]*url="([^"]+)"[^>]*type="image/i)
    || attr(b, /<img[^>]*src="([^"]+)"/i);
}

// Parsea un RSS 2.0 (BBC/Guardian/NPR/CNN/France24): titular, enlace real, fecha, miniatura y resumen corto.
export function parseFeed(xml: string, feed: Feed): Item[] {
  const items: Item[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1] ?? "";
    const title = clean(tag(b, "title"));
    const url = clean(tag(b, "link"));
    if (!title || !url) continue;
    items.push({ title, source: feed.source, url, date: clean(tag(b, "pubDate")), category: feed.category, image: imageOf(b), summary: clean(tag(b, "description")).slice(0, 220) });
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
