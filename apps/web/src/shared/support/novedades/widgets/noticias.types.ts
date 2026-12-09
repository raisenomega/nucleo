export type Noticia = { id: string; title: string; source: string; url: string; date: string; category?: string };

// Una noticia pineada se guarda AUTO-CONTENIDA en el propio pin_key (sin tabla ni migración nueva): así
// Mis Novedades la decodifica y la muestra siempre, aunque ya no esté en el feed en vivo. UTF-8 safe.
export function encodeNoticia(n: Noticia): string {
  const bytes = new TextEncoder().encode(JSON.stringify([n.title, n.source, n.url, n.date]));
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return "noticia:" + btoa(bin);
}

export function decodeNoticia(key: string): Noticia | null {
  try {
    const bin = atob(key.slice("noticia:".length));
    const arr = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))) as string[];
    const [title, source, url, date] = arr;
    if (!url) return null;
    return { id: url, title: title ?? "", source: source ?? "", url, date: date ?? "" };
  } catch {
    return null;
  }
}
