import { supabase } from "@shared/lib/supabase";

// B2 · Reporta a Guardian un input de Soporte con markup activo detectado (el texto ya se sanea/escapa
// aparte). Fire-and-forget: NUNCA bloquea al usuario; si el RPC aún no existe (migración del dueño) o
// falla, se traga el error. El event_type lo fija el servidor (whitelist) para que el cliente no forje.
export async function reportSupportThreat(field: string, sample: string): Promise<void> {
  try {
    await supabase.rpc("report_input_blocked", { p_field: field.slice(0, 40), p_sample: sample.slice(0, 200) });
  } catch { /* best-effort: la protección no depende de que el log funcione */ }
}
