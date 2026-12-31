// DIR-4f·R1 · Tipos del motor de facturación PRO-SCOPED (keyed por professional_id = auth.uid(), SIN tenant).
// Cotización que el pro emite desde un deal adjudicado; el cliente es el tenant del deal (resuelto server-side).
export type ProQuoteStatus = "draft" | "sent" | "accepted" | "rejected" | "converted";

export interface ProQuote {
  readonly id: string;
  readonly quoteNumber: string;
  readonly clientName: string;
  readonly serviceType: string;
  readonly scope: string;
  readonly total: number | null;
  readonly status: ProQuoteStatus;
  readonly createdAt: string;
}
