import { useEffect, useState } from "react";
import type { AgentChatRepo, ChatMsg } from "@cognition/domain/agent-chat.types";

// Estado del chat de un hilo. Montar con key={agentCode}:{sessionId} para resetear al cambiar.
// Si initialSessionId viene, retoma ese hilo (carga sus mensajes); si null, es chat nuevo.
export function useAgentChat(repo: AgentChatRepo, agentCode: string, initialSessionId: string | null, onSession: (id: string) => void) {
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [session, setSession] = useState<string | null>(initialSessionId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!initialSessionId) { setMsgs([]); return; }
    void repo.loadMessages(initialSessionId).then(setMsgs);
  }, [repo, initialSessionId]);
  async function send(text: string) {
    if (busy || text.trim() === "") return;
    setBusy(true); setError("");
    setMsgs((m) => [...m, { role: "user", content: text }]);
    const fresh = session === null;
    const r = await repo.send(agentCode, session, text);
    if (r.ok) {
      setSession(r.sessionId);
      setMsgs((m) => [...m, { role: "assistant", content: r.reply }]);
      if (fresh) onSession(r.sessionId);
    } else setError(r.error);
    setBusy(false);
  }
  return { msgs, busy, error, send };
}
