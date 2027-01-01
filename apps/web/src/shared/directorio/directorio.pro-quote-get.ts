// R6a · Getter PRO-scoped de la cotización de una propuesta (incluye borrador), para el chip de ciclo de vida.
// RPC pro_get_proposal_quote (definer, keyed professional_id = auth.uid()) vía wrapper public. null si no hay.
import { supabase } from "@shared/lib/supabase";
import { toQuote, type QuoteRow } from "./directorio.pro-billing.repository";
import type { ProQuote } from "./pro-billing.types";

export async function getProProposalQuote(proposalId: string): Promise<ProQuote | null> {
  const { data, error } = await supabase.rpc("pro_get_proposal_quote", { _proposal_id: proposalId });
  if (error) throw new Error(error.message);
  const r = (data as QuoteRow[] | null)?.[0];
  return r ? toQuote(r) : null;
}

// R6b · dealId del deal ligado a la propuesta (deals.proposal_id), para convertir a factura desde la fila. null si no hay.
export async function getProDealIdForProposal(proposalId: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("pro_get_deal_id_for_proposal", { _proposal_id: proposalId });
  if (error) throw new Error(error.message);
  return (data as string | null) ?? null;
}
