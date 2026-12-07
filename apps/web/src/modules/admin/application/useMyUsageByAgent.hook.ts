import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type AgentUsage = { agent: string; calls: number; cost: number };

// Desglose del consumo del tenant por agente en el mes corriente (RPC get_my_ai_usage_by_agent,
// tenant-facing). Array vacío => aún sin dato → la gráfica degrada con estado vacío. Read-only, una llamada.
export function useMyUsageByAgent() {
  const [data, setData] = useState<AgentUsage[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_ai_usage_by_agent").then(({ data: d, error }) => {
      if (!on) return;
      setData(!error && Array.isArray(d) ? (d as AgentUsage[]) : []);
      setLoading(false);
    });
    return () => { on = false; };
  }, []);
  return { data, loading };
}
