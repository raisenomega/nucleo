// R6a · Etiquetas del chip único de ciclo de vida de la cotización (lado pro). Separado: pro-portal.copy.ts está en 75 líneas.
export const QUOTE_CHIP_COPY = {
  es: { send: "Enviar cotización", sent: "Cotización enviada", delivered: "Cotización entregada", convert: "Convertir a factura", rejected: "Cotización rechazada", converted: "Facturada" },
  en: { send: "Send quote", sent: "Quote sent", delivered: "Quote delivered", convert: "Convert to invoice", rejected: "Quote rejected", converted: "Invoiced" },
} as const;
export type QuoteChipCopy = (typeof QUOTE_CHIP_COPY)["es"];
