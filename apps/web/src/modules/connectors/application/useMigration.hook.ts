import { useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type Mapping = Record<string, string | null>;
// Campos destino de un lead del CRM (deben coincidir con import_leads_batch + el prompt del Edge).
export const FIELDS = ["contact_name", "phone", "email", "address", "city", "service_requested", "quoted_price", "lead_source", "notes"] as const;

// Migración: (1) la IA mapea columnas CSV→campos (Edge migrate_map); (2) import idempotente (RPC).
export function useMigration() {
  const [busy, setBusy] = useState(false);
  const mapCsv = async (headers: string[], samples: Record<string, string>[]): Promise<Mapping | null> => {
    setBusy(true);
    const { data } = await supabase.functions.invoke("agent-chat", {
      body: { report: "migrate_map", text: JSON.stringify({ headers, samples: samples.slice(0, 5) }) },
    });
    setBusy(false);
    return (data as { mapping?: Mapping } | null)?.mapping ?? null;
  };
  const importLeads = async (rows: Record<string, unknown>[]): Promise<{ inserted: number; skipped: number } | null> => {
    setBusy(true);
    const { data, error } = await supabase.rpc("import_leads_batch", { p_rows: rows });
    setBusy(false);
    return error ? null : (data as { inserted: number; skipped: number });
  };
  return { busy, mapCsv, importLeads };
}
