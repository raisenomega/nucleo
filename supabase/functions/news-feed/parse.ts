import type { Topic } from "./sources.ts";

export type Item = { title: string; source: string; url: string; date: string; category: Topic };

const tag = (xml: string, name: string): string =>
  xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1]?.trim() ?? "";

const clean = (s: string): string => s
  .replace(/<!\[CDATA\[|\]\]>/g, "")
  .replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&apos;/g, "'")
  .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();

// Parsea un RSS de Google News. El <title> llega "Titular - Publisher"; <source> da el publisher limpio.
export function parseFeed(xml: string, category: Topic): Item[] {
  const items: Item[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1] ?? "";
    const source = clean(tag(b, "source"));
    let title = clean(tag(b, "title"));
    if (source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3)).trim();
    const url = clean(tag(b, "link"));
    if (title && url) items.push({ title, source: source || "Google News", url, date: clean(tag(b, "pubDate")), category });
  }
  return items;
}

// Quita duplicados por titular, ordena por fecha (más nuevo primero) y recorta al tope.
export function dedupeSort(items: Item[], cap: number): Item[] {
  const seen = new Set<string>();
  const out = items.filter((i) => {
    const k = i.title.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  out.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  return out.slice(0, cap);
}
