import { useCallback, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import { supabaseAgentReportRepository as repo } from "@cognition/infrastructure/supabase-agent-report.repository";

export type BoardMsg = { author_agent: string; to_agent: string | null; kind: string; text: string; round: number; created_at: string };

// PIZARRÓN A2A: orquesta rondas PLANAS (sin anidar). Ronda 1 todos aportan; el COO planifica la 2 (quién
// recibió preguntas responde); luego el COO sintetiza. Cada paso es 1 llamada plana → el muro nunca se compone.
export function useAgentBoard() {
  const [msgs, setMsgs] = useState<BoardMsg[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");

  const load = useCallback(async (topic: string) => {
    const { data } = await supabase.from("agent_board").select("author_agent, to_agent, kind, text, round, created_at").eq("topic", topic).order("created_at");
    setMsgs((data as BoardMsg[] | null) ?? []);
  }, []);

  const run = useCallback(async (topic: string, codes: string[]) => {
    if (busy || !topic.trim() || !codes.length) return;
    setBusy(true);
    try {
      let n = 0;
      for (const c of codes) { setProgress(`Ronda 1 · ${c} (${++n}/${codes.length})`); await repo.board(c, topic, 1); await load(topic); }
      const { data } = await supabase.from("agent_board").select("to_agent").eq("topic", topic).not("to_agent", "is", null);
      const targets = [...new Set(((data as { to_agent: string }[] | null) ?? []).map((m) => m.to_agent))].filter((x) => codes.includes(x));
      n = 0;
      for (const c of targets) { setProgress(`Ronda 2 · ${c} responde (${++n}/${targets.length})`); await repo.board(c, topic, 2); await load(topic); }
      setProgress("COO sintetiza…"); await repo.board("coo_virtual", topic, 3); await load(topic);
    } finally { setBusy(false); setProgress(""); }
  }, [busy, load]);

  return { msgs, busy, progress, load, run };
}
