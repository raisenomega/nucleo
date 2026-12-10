import { supabase } from "@shared/lib/supabase";

// Acceso anónimo a la cotización vía token (RPCs _public de la migración 124).
export interface PublicQuoteResp {
  status: string;
  quote?: {
    quote_number: string | null; client_name: string; client_email: string | null; client_phone: string | null;
    client_address: string | null; items: { description: string; quantity: number; line_total: number }[];
    subtotal: number; tax_total: number; total: number; notes: string | null; terms: string | null; valid_until: string | null;
  };
  tenant?: {
    display_name: string | null; legal_name: string | null; contact_phone: string | null;
    primary_color: string; accent_color: string; logo_url: string | null;
  };
  pdf_url?: string | null; pdf_url_expires_at?: string | null;
  tenant_display_name?: string | null; tenant_contact_phone?: string | null; responded_at?: string;
  invoice_token?: string | null;  // migr 68: al aceptar (fulfillment OFF) → token de la factura pagable
}

export async function getQuoteByToken(token: string): Promise<PublicQuoteResp> {
  const { data } = await supabase.rpc("_public_get_quote_by_token", { _token: token });
  return (data as PublicQuoteResp | null) ?? { status: "error" };
}

export async function respondQuote(token: string, decision: "accepted" | "rejected", note: string): Promise<PublicQuoteResp> {
  const { data } = await supabase.rpc("_public_quote_respond", { _token: token, _decision: decision, _note: note });
  return (data as PublicQuoteResp | null) ?? { status: "error" };
}

// H.1b: provisión automática de portal al aceptar (fire-and-forget). El Edge lee el email server-side del
// token; no bloquea la confirmación y nunca rompe la venta si falla (fail-safe).
export function provisionPortal(token: string): void {
  void supabase.functions.invoke("portal-provision", { body: { token } }).catch(() => {});
}

// H.2: camino inline — el cliente fija su contraseña y entra al toque. El Edge la setea (email del token,
// server-side); luego el panel hace signInWithPassword. Devuelve true si el Edge dejó la cuenta lista.
export async function enterPortal(token: string, password: string): Promise<boolean> {
  const { data } = await supabase.functions.invoke("portal-provision", { body: { token, password } });
  return !!(data as { ok?: boolean } | null)?.ok;
}
