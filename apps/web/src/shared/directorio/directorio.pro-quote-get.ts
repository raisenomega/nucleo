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
