// DIR-4f·R1 · Motor de facturación del pro (cotización). RPCs definer gateadas a professional_id = auth.uid().
// El pro emite desde un deal propio; cliente/precio se siembran server-side (nunca se expone tenant_id del cliente).
import { supabase } from "@shared/lib/supabase";
import type { ProQuote } from "./pro-billing.types";

interface QuoteRow { id: string; quote_number: string; client_name: string; service_type: string; total: number | null; status: string; created_at: string; }

const toQuote = (r: QuoteRow): ProQuote => ({
  id: r.id, quoteNumber: r.quote_number, clientName: r.client_name, serviceType: r.service_type,
  total: r.total, status: r.status as ProQuote["status"], createdAt: r.created_at,
});

// Crea una cotización sembrada desde el deal adjudicado. null = ok · string = error.
export async function createQuoteFromDeal(dealId: string): Promise<string | null> {
  const { error } = await supabase.rpc("pro_create_quote_from_deal", { _deal_id: dealId });
  return error ? error.message : null;
}

export async function listProQuotes(): Promise<ProQuote[]> {
  const { data, error } = await supabase.rpc("pro_list_quotes");
  if (error) throw new Error(error.message);
  return ((data as QuoteRow[] | null) ?? []).map(toQuote);
}
