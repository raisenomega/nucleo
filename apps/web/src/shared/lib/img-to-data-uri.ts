// Convierte una imagen remota (logo/foto de activo) a data-URI para react-pdf (evita CORS/carga lenta).
// SVG → null: el <Image> de react-pdf NO soporta SVG y lanzaría, rompiendo TODO el PDF (degrada a solo-nombre).
// `maxW` (opcional) reescala preservando transparencia (PNG). Se usa SOLO para el logo: se muestra a 40px pero
// se embebía a resolución completa (MB) y, repetido en el header fijo de cada página, reventaba la memoria del
// navegador en reportes multipágina. Las fotos (activos/evidencia) NO pasan maxW → quedan idénticas.
async function shrink(blob: Blob, maxW: number): Promise<Blob> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("decode"));
      i.src = url;
    });
    const scale = Math.min(1, maxW / (img.naturalWidth || maxW));
    if (scale >= 1) return blob;
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    const ctx = c.getContext("2d");
    if (!ctx) return blob;
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((res) => c.toBlob((b) => res(b ?? blob), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function imgToDataUri(url: string, maxW?: number): Promise<string | null> {
  try {
    let blob = await fetch(url).then((r) => r.blob());
    if (blob.type.includes("svg") || /\.svg(\?|$)/i.test(url)) return null;
    if (maxW) { try { blob = await shrink(blob, maxW); } catch { /* conserva el original si falla el reescalado */ } }
    return await new Promise((res) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result as string);
      fr.onerror = () => res(null);
      fr.readAsDataURL(blob);
    });
  } catch { return null; }
}
