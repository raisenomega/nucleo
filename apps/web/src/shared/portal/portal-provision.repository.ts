import { supabase } from "@shared/lib/supabase";

// Provisión de portal del cliente (Edge portal-provision). La ref identifica el objeto por token:
// cotización aceptada (/aprobar) ó orden pública (/orden, H.3). El Edge resuelve tenant+email SERVER-SIDE
// de ese token; nunca del input (M4/M5).
export type ProvisionRef = { token?: string; orderToken?: string };

// Fire-and-forget: provisiona la cuenta. No bloquea ni rompe la venta si falla (fail-safe).
export function provisionPortal(ref: ProvisionRef): void {
  void supabase.functions.invoke("portal-provision", { body: ref }).catch(() => {});
}

// Camino inline (H.2): el cliente fija su contraseña y el Edge deja la cuenta lista. true = lista.
export async function enterPortal(ref: ProvisionRef, password: string): Promise<boolean> {
  const { data } = await supabase.functions.invoke("portal-provision", { body: { ...ref, password } });
  return !!(data as { ok?: boolean } | null)?.ok;
}
