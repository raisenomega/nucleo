import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type DailyPoint = { d: string; calls: number; cost: number };

// Serie diaria de interacciones del tenant (RPC get_my_ai_usage_daily, tenant-facing). Array vacío => aún
// sin dato (RPC sin aplicar o sin tenant) → la gráfica muestra estado vacío honesto. Read-only, una llamada.
export function useMyUsageDaily() {
  const [data, setData] = useState<DailyPoint[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_ai_usage_daily").then(({ data: d, error }) => {
      if (!on) return;
      setData(!error && Array.isArray(d) ? (d as DailyPoint[]) : []);
      setLoading(false);
    });
    return () => { on = false; };
  }, []);
  return { data, loading };
}
