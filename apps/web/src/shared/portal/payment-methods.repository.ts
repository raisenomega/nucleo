import { supabase } from "@shared/lib/supabase";

// R-Pay1: SetupIntent + publishable key para guardar la tarjeta del cliente (Stripe Elements inline).
export async function createSetupIntent(): Promise<string | null> {
  const { data } = await supabase.rpc("portal_create_setup_intent");
  return (data as { client_secret?: string } | null)?.client_secret ?? null;
}

export async function getPublishableKey(): Promise<string | null> {
  const { data } = await supabase.rpc("_public_landing_pay_config", { _hostname: window.location.hostname });
  return (data as { publishableKey?: string } | null)?.publishableKey ?? null;
}
