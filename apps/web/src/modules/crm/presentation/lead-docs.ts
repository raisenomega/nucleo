import { supabase } from "@shared/lib/supabase";
import { supabaseQuoteRepository } from "@quotes/infrastructure/supabase-quote.repository";
import { supabaseInvoiceRepository } from "@billing/infrastructure/supabase-invoice.repository";
import type { Lead } from "@crm/domain/lead.types";

// Genera cotización/factura reales desde el lead (mismos RPC que LeadDetailActions) y arma el link WhatsApp.
export const leadQuoteId = (leadId: string) => supabaseQuoteRepository.fromLead(leadId);
export const leadInvoiceId = (leadId: string) => supabaseInvoiceRepository.fromLead(leadId);

// Último documento del lead (para el diálogo honesto anti-duplicación). null = no hay ninguno aún.
export interface LeadDoc { id: string; number: string | null; status: string }
const latestLeadDoc = async (table: "quotes" | "invoices", numCol: string, leadId: string): Promise<LeadDoc | null> => {
  const { data } = await supabase.from(table).select(`id,${numCol},status`).eq("linked_lead_id", leadId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const r = data as Record<string, unknown> | null;
  return r ? { id: r.id as string, number: (r[numCol] as string | null) ?? null, status: (r.status as string) ?? "" } : null;
};
export const leadExistingQuote = (leadId: string) => latestLeadDoc("quotes", "quote_number", leadId);
export const leadExistingInvoice = (leadId: string) => latestLeadDoc("invoices", "invoice_number", leadId);
export const leadWaHref = (l: Lead, msg: string) => `https://wa.me/${l.phone.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
