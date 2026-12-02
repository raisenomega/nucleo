import { supabaseQuoteRepository } from "@quotes/infrastructure/supabase-quote.repository";
import { quoteDoc } from "@quotes/presentation/pdf/quote-pdf";
import type { Quote } from "@quotes/domain/quote.types";
import type { NucleoDocSource } from "./nucleo-doc.types";

const name = (q: Quote) => `${q.quoteNumber ?? q.id.slice(0, 8)} · ${q.clientName}`;

// Fuente adjuntable: Cotización. Lista las cotizaciones y arma su PDF al vuelo.
export const quoteDocSource: NucleoDocSource = {
  key: "quote",
  label: (es) => (es ? "Cotización" : "Quote"),
  dept: (es) => (es ? "Cotizaciones" : "Quotes"),
  async list() {
    return (await supabaseQuoteRepository.list()).map((q) => ({ id: q.id, label: name(q), amount: q.total, date: q.createdAt }));
  },
  async build(id, brand, t) {
    const q = (await supabaseQuoteRepository.list()).find((x) => x.id === id);
    if (!q) return null;
    return { element: await quoteDoc(q, brand, t), filename: `${q.quoteNumber ?? "cotizacion"}.pdf` };
  },
};
