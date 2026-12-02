import type { ReactElement } from "react";

// Renderiza un loader de documento (@react-pdf/renderer, import dinámico) a un Blob PDF.
// Hermano de usePdfExport, pero devuelve los bytes en vez de abrir/descargar: lo usa el
// adjunto "Documento de Núcleo" para generar la factura/cotización al vuelo y adjuntarla.
export async function renderPdfBlob(loader: () => Promise<ReactElement>): Promise<Blob> {
  const [{ pdf }, element] = await Promise.all([import("@react-pdf/renderer"), loader()]);
  return pdf(element as Parameters<typeof pdf>[0]).toBlob();
}
