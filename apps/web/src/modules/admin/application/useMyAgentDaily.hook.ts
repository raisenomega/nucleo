import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type AgentDailyPoint = { d: string; agent: string; calls: number };

// Serie diaria por agente de los últimos 30 días (RPC get_my_agent_daily, tenant-facing). Para las
// mini-líneas de crecimiento. Array vacío => sin dato. Read-only, una llamada.
export function useMyAgentDaily() {
  const [data, setData] = useState<AgentDailyPoint[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_agent_daily").then(({ data: d, error }) => {
      if (!on) return;
      setData(!error && Array.isArray(d) ? (d as AgentDailyPoint[]) : []);
      setLoading(false);
    });
    return () => { on = false; };
  }, []);
  return { data, loading };
}
