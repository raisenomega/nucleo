import { useCallback, useRef, useState } from "react";
import { supabase } from "@shared/lib/supabase";
import type { AgentReportRepo } from "@cognition/domain/agent-report.types";
import type { AgentChatRepo } from "@cognition/domain/agent-chat.types";
import { boardFullDoc, type BoardMsg } from "@cognition/domain/agent-board-doc";

export type Turn = "pending" | "running" | "done";

// Síntesis del COO: tolerante a un Edge viejo que aún responda JSON {text} en vez de markdown.
const cooText = (raw: string): string => {
  try { const j = JSON.parse(raw.replace(/```json|```/g, "").trim()); if (j && typeof j.text === "string") return j.text; } catch { /* es markdown */ }
  return raw;
};

const BSEL = "author_agent, to_agent, kind, text, round, created_at";

// PIZARRÓN A2A con LÍNEA DE TIEMPO + hilos reabribles: corre plano por rondas (chip por turno), el COO
// cierra en markdown, y al terminar PERSISTE el hilo (board_start_session) para reabrirlo con su documento.
export function useAgentBoard(repo: AgentReportRepo, chat: AgentChatRepo, onSaved?: (id: string) => void) {
  const [msgs, setMsgs] = useState<BoardMsg[]>([]);
  const [turn, setTurn] = useState<Record<string, Turn>>({});
  const [cooMd, setCooMd] = useState("");
  const [judge, setJudge] = useState("");                       // veredicto del COO-Juez (JSON), solo-dueño
  const [saved, setSaved] = useState({ topic: "", doc: "" });   // hilo REABIERTO (histórico), vacío durante una corrida
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const mark = (c: string, s: Turn) => setTurn((m) => ({ ...m, [c]: s }));

  const load = useCallback(async (topic: string) => {
    const { data } = await supabase.from("agent_board").select(BSEL).eq("topic", topic).order("created_at");
    setMsgs((data as BoardMsg[] | null) ?? []);
  }, []);

  const reset = useCallback(() => { setMsgs([]); setTurn({}); setCooMd(""); setJudge(""); setSaved({ topic: "", doc: "" }); setProgress(""); }, []);

  const openSession = useCallback(async (sessionId: string) => {
    const rows = await chat.loadMessages(sessionId);
    setMsgs([]); setTurn({}); setCooMd("");
    setSaved({ topic: rows.find((r) => r.role === "user")?.content ?? "", doc: rows.find((r) => r.role === "assistant")?.content ?? "" });
    setJudge(await chat.loadBoardJudge(sessionId));
  }, [chat]);

  const run = useCallback(async (topic: string, codes: string[], locale?: string, judgeOn?: boolean) => {
    if (busy || !topic.trim() || !codes.length) return;
    setBusy(true); setMsgs([]); setCooMd(""); setJudge(""); setSaved({ topic: "", doc: "" }); setElapsed(0);
    setTurn(Object.fromEntries(codes.map((c) => [c, "pending" as Turn])));
    timer.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    try {
      for (const c of codes) { mark(c, "running"); setProgress(`Ronda 1 · ${c}`); await repo.board(c, topic, 1, locale); mark(c, "done"); await load(topic); }
      const { data } = await supabase.from("agent_board").select("to_agent").eq("topic", topic).not("to_agent", "is", null);
      const targets = [...new Set(((data as { to_agent: string }[] | null) ?? []).map((m) => m.to_agent))].filter((x) => codes.includes(x));
      for (const c of targets) { mark(c, "running"); setProgress(`Ronda 2 · ${c}`); await repo.board(c, topic, 2, locale); mark(c, "done"); await load(topic); }
      setProgress("COO…"); const synth = cooText(await repo.board("coo_virtual", topic, 3, locale)); setCooMd(synth);
      const fin = (await supabase.from("agent_board").select(BSEL).eq("topic", topic).order("created_at")).data as BoardMsg[] | null;
      const doc = boardFullDoc(fin ?? [], synth, locale === "en");
      const sid = await chat.saveBoard(topic, doc);
      if (sid && onSaved) onSaved(sid);
      if (sid && judgeOn) { setProgress("COO-Juez…"); setJudge(await chat.judgeBoard(sid, doc)); }
    } finally { if (timer.current) clearInterval(timer.current); setBusy(false); setProgress(""); }
  }, [busy, load, repo, chat, onSaved]);

  return { msgs, turn, cooMd, judge, saved, busy, progress, elapsed, run, openSession, reset };
}
