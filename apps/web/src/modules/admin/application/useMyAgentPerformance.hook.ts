import { useEffect, useState } from "react";
import { supabase } from "@shared/lib/supabase";

export type AgentPerf = { agent: string; calls: number; ok: number; tokens: number; cost: number };
export type Performance = { totalTokens: number; totalCalls: number; totalOk: number; agents: AgentPerf[] };

// Performance de agentes del mes (RPC get_my_agent_performance, tenant-facing). null => sin dato/RPC sin
// aplicar → la UI degrada. Read-only, una llamada. "Tokens" = tokens de IA (in+out), no de conectores.
export function useMyAgentPerformance() {
  const [data, setData] = useState<Performance | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    void supabase.rpc("get_my_agent_performance").then(({ data: d, error }) => {
      if (!on) return;
      const r = !error && d && typeof d === "object"
        ? (d as { total_tokens?: number; total_calls?: number; total_ok?: number; agents?: AgentPerf[] }) : null;
      setData(r ? {
        totalTokens: Number(r.total_tokens ?? 0), totalCalls: Number(r.total_calls ?? 0),
        totalOk: Number(r.total_ok ?? 0), agents: Array.isArray(r.agents) ? r.agents : [],
      } : null);
      setLoading(false);
    });
    return () => { on = false; };
  }, []);
  return { data, loading };
}
