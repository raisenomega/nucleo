// Imprime un elemento a PDF nativo del navegador en una ventana AISLADA, con el estilo y las fuentes REALES
// de la app (copia los <link>/<style> del head vivo) → el PDF es idéntico a la pantalla (mismos colores/letra).
// No toca el DOM ni el estado de la app. Los elementos con [data-print-hide] (botones/filtros) se excluyen.
export function printReport(root: HTMLElement | null, title: string): void {
  if (!root) return;
  const w = window.open("", "_blank", "width=960,height=1200");
  if (!w) { window.alert("Permite las ventanas emergentes para generar el PDF."); return; }
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("[data-print-hide]").forEach((el) => el.remove());
  const head = Array.from(document.head.querySelectorAll("link, style")).map((n) => n.outerHTML).join("");
  const html = document.documentElement;
  const extra = "@page{margin:14mm}html,body{margin:0;background:#fff}body{padding:20px}"
    + "*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}";
  const doc = w.document;
  doc.open();
  doc.write(`<!doctype html><html lang="es" class="${html.className}" data-theme="${html.getAttribute("data-theme") ?? ""}">`
    + `<head><meta charset="utf-8"><title>${title}</title>${head}<style>${extra}</style></head>`
    + `<body>${clone.outerHTML}</body></html>`);
  doc.close();
  const go = () => { w.focus(); w.print(); w.close(); };
  if (doc.readyState === "complete") setTimeout(go, 350);
  else w.addEventListener("load", () => setTimeout(go, 350));
}
