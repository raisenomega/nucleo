// Captura la página actual (ignorando el drawer de Soporte) y la re-encodea a PNG client-side.
// Sin archivo del usuario, sin subida: superficie de upload malicioso = cero. El re-encode por canvas
// descarta cualquier metadata. html2canvas-pro se carga ON-DEMAND (chunk aparte) solo al capturar.
// NOTA: es html2canvas-PRO (fork mantenido), no html2canvas@1.4.1: ese no parsea el CSS de Tailwind v4
// (color-mix/oklch) y reventaba al leer los estilos computados -> captura fallaba en silencio.

const MAX_BYTES = 10 * 1024 * 1024; // mismo tope que los adjuntos de email (ATTACH_MAX_BYTES)

export type CaptureResult = { ok: true; dataUrl: string } | { ok: false; reason: string };

const bytesOf = (dataUrl: string): number => Math.floor((dataUrl.length - dataUrl.indexOf(",") - 1) * 3 / 4);

const downscale = (src: HTMLCanvasElement): string => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.floor(src.width / 2));
  c.height = Math.max(1, Math.floor(src.height / 2));
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL("image/png");
};

export async function captureScreen(es: boolean): Promise<CaptureResult> {
  const fail = (): CaptureResult => ({ ok: false, reason: es ? "No se pudo capturar la pantalla" : "Could not capture screen" });
  try {
    const { default: html2canvas } = await import("html2canvas-pro");
    const canvas = await html2canvas(document.body, {
      backgroundColor: null, logging: false, useCORS: true,
      scale: Math.min(1, window.devicePixelRatio || 1),
      ignoreElements: (el) => el instanceof HTMLElement && el.dataset.supportIgnore === "1",
    });
    let dataUrl = canvas.toDataURL("image/png"); // re-encode: sin metadata del origen
    if (bytesOf(dataUrl) > MAX_BYTES) dataUrl = downscale(canvas);
    if (!dataUrl) return fail();
    if (bytesOf(dataUrl) > MAX_BYTES) return { ok: false, reason: es ? "La captura es demasiado grande" : "Screenshot too large" };
    return { ok: true, dataUrl };
  } catch { return fail(); }
}
