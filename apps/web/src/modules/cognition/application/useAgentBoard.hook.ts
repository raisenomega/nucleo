import { useCallback, useRef, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import type { AgentReportRepo } from "@cognition/domain/agent-report.types";
import type { BoardMsg } from "@cognition/domain/agent-board-doc";

export type Turn = "pending" | "running" | "done";

// Síntesis del COO: tolerante a un Edge viejo que aún responda JSON {text} en vez de markdown.
const cooText = (raw: string): string => {
  try { const j = JSON.parse(raw.replace(/```json|```/g, "").trim()); if (j && typeof j.text === "string") return j.text; } catch { /* es markdown */ }
  return raw;
};

// PIZARRÓN A2A con LÍNEA DE TIEMPO: cada agente corre PLANO por rondas; el chip se enciende en su turno
// (pending→running→done) y el COO cierra con una SÍNTESIS GENERAL en markdown. Sin llamadas anidadas.
export function useAgentBoard(repo: AgentReportRepo) {
  const [msgs, setMsgs] = useState<BoardMsg[]>([]);
  const [turn, setTurn] = useState<Record<string, Turn>>({});
  const [cooMd, setCooMd] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const mark = (c: string, s: Turn) => setTurn((m) => ({ ...m, [c]: s }));

  const load = useCallback(async (topic: string) => {
    const { data } = await supabase.from("agent_board").select("author_agent, to_agent, kind, text, round, created_at").eq("topic", topic).order("created_at");
    setMsgs((data as BoardMsg[] | null) ?? []);
  }, []);

  const run = useCallback(async (topic: string, codes: string[], locale?: string) => {
    if (busy || !topic.trim() || !codes.length) return;
    setBusy(true); setMsgs([]); setCooMd(""); setElapsed(0);
    setTurn(Object.fromEntries(codes.map((c) => [c, "pending" as Turn])));
    timer.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    try {
      for (const c of codes) { mark(c, "running"); setProgress(`Ronda 1 · ${c}`); await repo.board(c, topic, 1, locale); mark(c, "done"); await load(topic); }
      const { data } = await supabase.from("agent_board").select("to_agent").eq("topic", topic).not("to_agent", "is", null);
      const targets = [...new Set(((data as { to_agent: string }[] | null) ?? []).map((m) => m.to_agent))].filter((x) => codes.includes(x));
      for (const c of targets) { mark(c, "running"); setProgress(`Ronda 2 · ${c}`); await repo.board(c, topic, 2, locale); mark(c, "done"); await load(topic); }
      setProgress("COO…"); setCooMd(cooText(await repo.board("coo_virtual", topic, 3, locale)));
    } finally { if (timer.current) clearInterval(timer.current); setBusy(false); setProgress(""); }
  }, [busy, load, repo]);

  return { msgs, turn, cooMd, busy, progress, elapsed, run };
}
