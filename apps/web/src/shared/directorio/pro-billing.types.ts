// DIR-4f·R1 · Tipos del motor de facturación PRO-SCOPED (keyed por professional_id = auth.uid(), SIN tenant).
// Cotización que el pro emite desde un deal adjudicado; el cliente es el tenant del deal (resuelto server-side).
export type ProQuoteStatus = "draft" | "sent" | "accepted" | "rejected" | "converted";

export interface ProQuote {
  readonly id: string;
  readonly quoteNumber: string;
  readonly clientName: string;
  readonly clientPhone: string;
  readonly clientEmail: string;
  readonly clientAddress: string;
  readonly serviceType: string;
  readonly scope: string;
  readonly items: readonly ProQuoteItem[];
  readonly subtotal: number | null;
  readonly taxTotal: number | null;
  readonly total: number | null;
  readonly notes: string;
  readonly terms: string;
  readonly validUntil: string | null;
  readonly status: ProQuoteStatus;
  readonly createdAt: string;
}

// DIR-4f·R4a · Cotización rica (paridad A1): líneas editables + contacto + totales. Lo que el pro guarda/envía.
export interface ProQuoteItem {
  readonly description: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly taxPct: number;
  readonly discountPct: number;
  readonly lineTotal: number;
}
export interface ProQuoteSaveInput {
  readonly clientName: string;
  readonly clientPhone: string;
  readonly clientEmail: string;
  readonly clientAddress: string;
  readonly scope: string;
  readonly items: readonly ProQuoteItem[];
  readonly subtotal: number;
  readonly taxTotal: number;
  readonly total: number;
  readonly notes: string;
  readonly terms: string;
  readonly validUntil: string | null;
}

// DIR-4f·R3 · Factura del pro, creada desde un deal (convierte la cotización aceptada si existe).
export type ProInvoiceStatus = "draft" | "sent" | "paid" | "void";
export interface ProInvoice {
  readonly id: string;
  readonly invoiceNumber: string;
  readonly clientName: string;
  readonly serviceType: string;
  readonly scope: string;
  readonly total: number | null;
  readonly status: ProInvoiceStatus;
  readonly createdAt: string;
}
