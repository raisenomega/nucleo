// Captura los SVG (Recharts) y canvas (3D) del panel a PNG (dataURL) para incrustar en el PDF
// la MISMA gráfica que se ve en pantalla. Client-only (usa document/Image/canvas).

async function nodeToPng(node: SVGElement | HTMLCanvasElement): Promise<string | null> {
  try {
    if (node instanceof HTMLCanvasElement) return node.toDataURL("image/png");
    const r = node.getBoundingClientRect();
    const w = Math.max(r.width, 320), h = Math.max(r.height, 200);
    const xml = new XMLSerializer().serializeToString(node);
    const src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(xml)))}`;
    const img = new Image();
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("img")); img.src = src; });
    const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2;
    const ctx = c.getContext("2d"); if (!ctx) return null;
    ctx.fillStyle = "white"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/png");
  } catch { return null; }
}

export async function capturePngs(root: HTMLElement): Promise<string[]> {
  const nodes = Array.from(root.querySelectorAll<SVGElement | HTMLCanvasElement>("svg.recharts-surface, canvas"));
  const out: string[] = [];
  for (const n of nodes) { const p = await nodeToPng(n); if (p) out.push(p); }
  return out;
}
