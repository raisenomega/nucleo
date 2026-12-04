// Privacidad del render de correo (R3 / A-R3f): detectar y neutralizar TODA carga remota
// auto-disparada (pixel de rastreo) antes de inyectar el HTML al iframe sandbox.
// Vectores cubiertos: <img src>, srcset, CSS url(), background= (legacy), poster, <image href> (SVG).
const PH_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 80'><rect width='120' height='80' fill='whitesmoke' stroke='silver'/><circle cx='38' cy='28' r='8' fill='silver'/><path d='M20 64 L48 40 L70 60 L88 44 L104 64 Z' fill='silver'/></svg>";
const PH = `data:image/svg+xml,${encodeURIComponent(PH_SVG)}`;

export const hasRemote = (h: string): boolean =>
  /<img\b[^>]*?\ssrc=["']?https?:\/\//i.test(h) ||
  /\ssrcset=["'][^"']*https?:\/\//i.test(h) ||
  /url\(\s*['"]?https?:\/\//i.test(h) ||
  /\sbackground=["']?https?:\/\//i.test(h) ||
  /\sposter=["']?https?:\/\//i.test(h) ||
  /<image\b[^>]*?\s(?:xlink:)?href=["']?https?:\/\//i.test(h);

export const blockImgs = (h: string): string =>
  h.replace(/(<img\b[^>]*?)\ssrc=(["'])https?:\/\/[^"']*\2/gi, `$1 src="${PH}" data-blocked`)
    .replace(/\ssrcset=(["'])[^"']*\1/gi, " data-blocked-srcset")
    .replace(/url\(\s*(['"]?)https?:\/\/[^)'"]*\1\s*\)/gi, "url()")
    .replace(/(<[^>]*?)\sbackground=(["']?)https?:\/\/[^"'\s>]*\2/gi, "$1 data-blocked-bg")
    .replace(/\sposter=(["']?)https?:\/\/[^"'\s>]*\1/gi, " data-blocked-poster")
    .replace(/(<image\b[^>]*?)\s(?:xlink:)?href=(["']?)https?:\/\/[^"'\s>]*\2/gi, "$1 data-blocked-svgimg");
