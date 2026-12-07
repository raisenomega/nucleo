import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

// Consumo del tenant en el mes corriente (RPC get_my_ai_usage_month, tenant-facing). Devuelve las
// interacciones (calls). calls=null => aún no disponible (RPC sin aplicar o sin tenant) → la UI
// muestra "—" sin romperse. Read-only, una llamada.
export function useMyUsageMonth() {
  const [calls, setCalls] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_ai_usage_month").then(({ data, error }) => {
      if (!on) return;
      const row = !error && data && typeof data === "object" ? (data as { calls?: number }) : null;
      setCalls(row ? Number(row.calls ?? 0) : null);
      setLoading(false);
    });
    return () => { on = false; };
  }, []);
  return { calls, loading };
}
