export type Noticia = { id: string; title: string; source: string; url: string; date: string; image?: string; summary?: string; category?: string };

// Una noticia (al abrirla o pinearla) se guarda AUTO-CONTENIDA en el pin_key / sel (sin tabla ni migración):
// así se renderiza SIEMPRE dentro de Novedades, aunque ya no esté en el feed en vivo. UTF-8 safe.
export function encodeNoticia(n: Noticia): string {
  const bytes = new TextEncoder().encode(JSON.stringify([n.title, n.source, n.url, n.date, n.image ?? "", n.summary ?? ""]));
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return "noticia:" + btoa(bin);
}

export function decodeNoticia(key: string): Noticia | null {
  try {
    const bin = atob(key.slice("noticia:".length));
    const arr = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))) as string[];
    const [title, source, url, date, image, summary] = arr;
    if (!url) return null;
    return { id: url, title: title ?? "", source: source ?? "", url, date: date ?? "", image: image || undefined, summary: summary || undefined };
  } catch {
    return null;
  }
}
