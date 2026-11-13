import { useState } from "react";
import type { AgentChatRepo, ChatMsg } from "@cognition/domain/agent-chat.types";

// Estado del chat de UN agente (montar con key=agentCode para resetear al cambiar de agente).
export function useAgentChat(repo: AgentChatRepo, agentCode: string) {
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [session, setSession] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function send(text: string) {
    if (busy || text.trim() === "") return;
    setBusy(true); setError("");
    setMsgs((m) => [...m, { role: "user", content: text }]);
    const r = await repo.send(agentCode, session, text);
    if (r.ok) { setSession(r.sessionId); setMsgs((m) => [...m, { role: "assistant", content: r.reply }]); }
    else setError(r.error);
    setBusy(false);
  }
  return { msgs, busy, error, send };
}
