// Captura los <canvas> (3D/WebGL) del panel a PNG (dataURL) para incrustar la MISMA escena en el PDF.
// Las gráficas 2D (Recharts) NO se capturan: se redibujan nativas en el PDF (AgentChartPdf), más fiable.
// Client-only. El canvas 3D usa preserveDrawingBuffer para que toDataURL no salga en blanco.
export async function capturePngs(root: HTMLElement): Promise<string[]> {
  const out: string[] = [];
  for (const c of Array.from(root.querySelectorAll("canvas"))) {
    try { out.push((c as HTMLCanvasElement).toDataURL("image/png")); } catch { /* sin captura */ }
  }
  return out;
}
