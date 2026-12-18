import { supabase } from "@shared/lib/supabase";
import type { SavedCard } from "@shared/portal/payment-methods.repository";

// R5.4a: método de pago del TENANT frente al Stripe de PLATAFORMA (self-service en /planes). Espejo de
// R-Pay (portal cliente) pero contra platform_stripe_config; gate is_ceo_or_above() vive en las RPC (BD).
// Agregar tarjeta = SetupIntent (NO cobra). El SetupIntent devuelve también la publishable key (no secreta).
export type PlatformSetup = { clientSecret: string; publishableKey: string };
export type SetupResult = { setup: PlatformSetup | null; error: string | null };

async function runSetup(rpc: "platform_create_setup_intent" | "platform_create_setup_intent_apm"): Promise<SetupResult> {
  const { data, error } = await supabase.rpc(rpc);
  if (error) return { setup: null, error: error.message };
  const r = data as { client_secret?: string; publishableKey?: string } | null;
  if (!r?.client_secret || !r?.publishableKey) return { setup: null, error: "Respuesta incompleta del servidor." };
  return { setup: { clientSecret: r.client_secret, publishableKey: r.publishableKey }, error: null };
}

export const platformCreateSetupIntent = () => runSetup("platform_create_setup_intent");
export const platformCreateSetupIntentApm = () => runSetup("platform_create_setup_intent_apm");

export async function platformListPaymentMethods(): Promise<SavedCard[]> {
  const { data } = await supabase.rpc("platform_list_payment_methods");
  const rows = (data as Array<Record<string, unknown>> | null) ?? [];
  return rows.map((r) => ({
    id: String(r.id), type: String(r.type ?? "card"), brand: String(r.brand ?? ""), last4: String(r.last4 ?? ""),
    expMonth: Number(r.exp_month ?? 0), expYear: Number(r.exp_year ?? 0), isDefault: Boolean(r.is_default),
  }));
}

export async function platformDetachPaymentMethod(pm: string): Promise<boolean> {
  const { error } = await supabase.rpc("platform_detach_payment_method", { p_pm: pm });
  return !error;
}

export async function platformSetDefaultPaymentMethod(pm: string): Promise<boolean> {
  const { error } = await supabase.rpc("platform_set_default_payment_method", { p_pm: pm });
  return !error;
}
