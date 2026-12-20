import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

// Banda de cuota del mes vs el tope Starter ($29 / 3.000 msgs). El corte duro ya vive
// en _web_agent_quota_ok; esto es solo el aviso proactivo (read-only, superadmin).
export type QuotaBand = "ok" | "warn" | "full";
export type QuotaRow = {
  tenant_id: string; name: string;
  used_msgs: number; cap_msgs: number;
  used_usd: number; cap_usd: number;
  pct: number; band: QuotaBand;
};

// Mapa por tenant_id (solo Starter con consumo este mes). Los demas no llevan chip.
export function useAIQuota() {
  const [map, setMap] = useState<Record<string, QuotaRow>>({});
  useEffect(() => {
    void supabase.rpc("get_ai_quota_utilization").then(({ data }) => {
      const rows = (data as QuotaRow[] | null) ?? [];
      setMap(Object.fromEntries(rows.map((r) => [r.tenant_id, r])));
    });
  }, []);
  return map;
}
