// DIR-4f · Motor de facturación del pro (cotización). RPCs definer gateadas por identidad.
// La cotización vive en la propuesta (antes del deal): el pro la emite, el tenant la acepta → se crea el deal.
import { supabase } from "@shared/lib/supabase";
import type { ProQuote, ProQuoteItem, ProInvoice, ProQuoteSaveInput } from "./pro-billing.types";

export interface QuoteRow {
  id: string; quote_number: string; client_name: string; client_phone: string | null; client_email: string | null;
  client_address: string | null; service_type: string; scope: string; items: ProQuoteItem[] | null;
  subtotal: number | null; tax_total: number | null; total: number | null; notes: string | null;
  terms: string | null; valid_until: string | null; status: string; created_at: string;
  pro_name: string | null; style_primary: string | null; style_accent: string | null; style_logo: string | null;
  viewed_at?: string | null;
}
interface InvoiceRow { id: string; invoice_number: string; client_name: string; service_type: string; scope: string; total: number | null; status: string; created_at: string; }

export const toQuote = (r: QuoteRow): ProQuote => ({
  id: r.id, quoteNumber: r.quote_number, clientName: r.client_name, clientPhone: r.client_phone ?? "",
  clientEmail: r.client_email ?? "", clientAddress: r.client_address ?? "", serviceType: r.service_type,
  scope: r.scope, items: r.items ?? [], subtotal: r.subtotal, taxTotal: r.tax_total, total: r.total,
  notes: r.notes ?? "", terms: r.terms ?? "", validUntil: r.valid_until, status: r.status as ProQuote["status"], createdAt: r.created_at,
  proName: r.pro_name ?? "", stylePrimary: r.style_primary, styleAccent: r.style_accent, styleLogo: r.style_logo,
  viewedAt: r.viewed_at ?? null,
});

const toInvoice = (r: InvoiceRow): ProInvoice => ({
  id: r.id, invoiceNumber: r.invoice_number, clientName: r.client_name, serviceType: r.service_type,
  scope: r.scope, total: r.total, status: r.status as ProInvoice["status"], createdAt: r.created_at,
});

// R2 · El pro emite (y envía in-house) una cotización desde su propuesta enviada. null = ok · string = error.
export async function createQuoteFromProposal(proposalId: string): Promise<string | null> {
  const { error } = await supabase.rpc("pro_create_quote_from_proposal", { _proposal_id: proposalId });
  return error ? error.message : null;
}

// R4a · El pro guarda la cotización rica (paridad A1): upsert borrador (status 'draft') o envía ('sent'). null = ok.
export async function saveProQuote(proposalId: string, input: ProQuoteSaveInput, status: "draft" | "sent"): Promise<string | null> {
  const { error } = await supabase.rpc("pro_save_quote", { _proposal_id: proposalId, _payload: input, _status: status });
  return error ? error.message : null;
}

// Lista las cotizaciones del pro (panel Facturación).
export async function listProQuotes(): Promise<ProQuote[]> {
  const { data, error } = await supabase.rpc("pro_list_quotes");
  if (error) throw new Error(error.message);
  return ((data as QuoteRow[] | null) ?? []).map(toQuote);
}

// R2 · Lado tenant: la cotización (si existe) de una propuesta sobre una solicitud propia. null si no hay.
export async function getProposalQuote(proposalId: string): Promise<ProQuote | null> {
  const { data, error } = await supabase.rpc("tenant_get_proposal_quote", { _proposal_id: proposalId });
  if (error) throw new Error(error.message);
  const r = (data as QuoteRow[] | null)?.[0];
  return r ? toQuote(r) : null;
}

// R2 · Lado tenant: aceptar (crea el deal) o rechazar la cotización. null = ok · string = error.
export async function respondQuote(quoteId: string, accept: boolean): Promise<string | null> {
  const { error } = await supabase.rpc("respond_quote", { _quote_id: quoteId, _accept: accept });
  return error ? error.message : null;
}

// R3 · El pro crea la factura desde un deal propio (convierte la cotización aceptada si existe). null = ok.
export async function createInvoiceFromDeal(dealId: string): Promise<string | null> {
  const { error } = await supabase.rpc("pro_create_invoice_from_deal", { _deal_id: dealId });
  return error ? error.message : null;
}

export async function listProInvoices(): Promise<ProInvoice[]> {
  const { data, error } = await supabase.rpc("pro_list_invoices");
  if (error) throw new Error(error.message);
  return ((data as InvoiceRow[] | null) ?? []).map(toInvoice);
}
