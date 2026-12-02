import { supabase } from "@shared/lib/supabase";

// B2 · Reporta a Guardian/Sentinel un archivo bloqueado por la sanitización del upload. Fire-and-forget:
// NUNCA bloquea al usuario ni a la sanitización (el bloqueo ya ocurrió en cliente); si el RPC aún no existe
// o falla, se traga el error. El event_type lo fija el servidor (whitelist) para que el cliente no forje eventos.
export async function reportUploadBlocked(filename: string, reason: string): Promise<void> {
  try {
    await supabase.rpc("report_upload_blocked", { p_filename: filename.slice(0, 200), p_reason: reason.slice(0, 200) });
  } catch { /* best-effort: la protección no depende de que el log funcione */ }
}
