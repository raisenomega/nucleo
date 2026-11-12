import type { PdfBrand } from "@shared/pdf/pdf-brand";

// Imprime un elemento a PDF nativo del navegador en una ventana AISLADA, con el estilo y las fuentes REALES
// de la app (copia los <link>/<style> del head vivo) → el PDF es idéntico a la pantalla (mismos colores/letra).
// Antepone un encabezado con logo + nombre de la compañía (solo en el documento). Los [data-print-hide] se excluyen.
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

export function printReport(root: HTMLElement | null, title: string, brand: PdfBrand): void {
  if (!root) return;
  const w = window.open("", "_blank", "width=960,height=1200");
  if (!w) { window.alert("Permite las ventanas emergentes para generar el PDF."); return; }
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("[data-print-hide]").forEach((el) => el.remove());
  const head = Array.from(document.head.querySelectorAll("link, style")).map((n) => n.outerHTML).join("");
  const img = brand.logo ? `<img src="${brand.logo}" alt="" style="height:42px;width:auto;object-fit:contain" />` : "";
  const header = `<div style="display:flex;align-items:center;gap:12px;border-bottom:3px solid ${brand.primaryColor};padding-bottom:10px;margin-bottom:18px">`
    + `${img}<span style="font-size:20px;font-weight:700;color:${brand.primaryColor}">${esc(brand.name)}</span></div>`;
  const html = document.documentElement;
  const extra = "@page{margin:14mm}html,body{margin:0;background:#fff}body{padding:20px}"
    + "*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}";
  const doc = w.document;
  doc.open();
  doc.write(`<!doctype html><html lang="es" class="${html.className}" data-theme="${html.getAttribute("data-theme") ?? ""}">`
    + `<head><meta charset="utf-8"><title>${esc(title)}</title>${head}<style>${extra}</style></head>`
    + `<body>${header}${clone.outerHTML}</body></html>`);
  doc.close();
  const go = () => { w.focus(); w.print(); w.close(); };
  if (doc.readyState === "complete") setTimeout(go, 350);
  else w.addEventListener("load", () => setTimeout(go, 350));
}
