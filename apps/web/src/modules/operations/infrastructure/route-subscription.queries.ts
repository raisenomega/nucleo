import { supabase } from "@shared/lib/supabase";
import type { RepoResult, StopSubOption } from "@operations/domain/route.types";

const norm = (v: string) => v.replace(/\D/g, "");

// R-Recon1: enlace explícito parada<->suscripción marcado por el empleado. Postea el income con
// método "Suscripción (Stripe)" vía RPC definer (guard: routes.edit O creador O asignado; mismo tenant+cliente).
export async function completeStopViaSubscription(stopId: string, subscriptionId: string): Promise<RepoResult> {
  const { error } = await supabase.rpc("complete_route_stop_subscription", { p_stop_id: stopId, p_subscription_id: subscriptionId });
  return error ? { ok: false, error: error.message } : { ok: true };
}

// Suscripciones activas del cliente de la parada (RLS acota al tenant); match por teléfono normalizado.
export async function listActiveStopSubscriptions(phone: string): Promise<readonly StopSubOption[]> {
  const d = norm(phone);
  if (!d) return [];
  const { data } = await supabase.from("stripe_subscriptions").select("id,item_name,customer_phone").eq("status", "active");
  return ((data as { id: string; item_name: string | null; customer_phone: string | null }[] | null) ?? [])
    .filter((s) => norm(s.customer_phone ?? "") === d).map((s) => ({ id: s.id, itemName: s.item_name ?? "" }));
}
