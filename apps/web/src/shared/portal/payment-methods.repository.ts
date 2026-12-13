import { supabase } from "@shared/lib/supabase";

// R-Pay1: SetupIntent + publishable key para guardar la tarjeta del cliente (Stripe Elements inline).
export async function createSetupIntent(): Promise<string | null> {
  const { data } = await supabase.rpc("portal_create_setup_intent");
  return (data as { client_secret?: string } | null)?.client_secret ?? null;
}

// R-Pay2.3: SetupIntent con TODOS los métodos (Klarna/wallets/etc) para el PaymentElement.
export async function createSetupIntentApm(): Promise<string | null> {
  const { data } = await supabase.rpc("portal_create_setup_intent_apm");
  return (data as { client_secret?: string } | null)?.client_secret ?? null;
}

export async function getPublishableKey(): Promise<string | null> {
  const { data } = await supabase.rpc("_public_landing_pay_config", { _hostname: window.location.hostname });
  return (data as { publishableKey?: string } | null)?.publishableKey ?? null;
}

export type SavedCard = { id: string; type: string; brand: string; last4: string; expMonth: number; expYear: number; isDefault: boolean };

export async function listPaymentMethods(): Promise<SavedCard[]> {
  const { data } = await supabase.rpc("portal_list_payment_methods");
  const rows = (data as Array<Record<string, unknown>> | null) ?? [];
  return rows.map((r) => ({
    id: String(r.id), type: String(r.type ?? "card"), brand: String(r.brand ?? ""), last4: String(r.last4 ?? ""),
    expMonth: Number(r.exp_month ?? 0), expYear: Number(r.exp_year ?? 0), isDefault: Boolean(r.is_default),
  }));
}

export async function detachPaymentMethod(pm: string): Promise<boolean> {
  const { error } = await supabase.rpc("portal_detach_payment_method", { p_pm: pm });
  return !error;
}

export async function setDefaultPaymentMethod(pm: string): Promise<boolean> {
  const { error } = await supabase.rpc("portal_set_default_payment_method", { p_pm: pm });
  return !error;
}

// R-Pay3.3: pagar una factura con la tarjeta guardada (off_session). Devuelve el estado honesto del cobro.
export type PayResult = { ok: boolean; status: string };
export async function payInvoiceSavedPm(invoiceId: string): Promise<PayResult> {
  const { data, error } = await supabase.rpc("portal_pay_invoice_saved_pm", { p_invoice_id: invoiceId });
  if (error) return { ok: false, status: "failed" };
  const r = data as { ok?: boolean; status?: string } | null;
  return { ok: Boolean(r?.ok), status: String(r?.status ?? "failed") };
}
