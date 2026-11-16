import { useEffect, useState } from "react";
import type { AgentChatRepo, ChatMsg, AgentDoc } from "@cognition/domain/agent-chat.types";

// Estado del chat de un hilo (key={agentCode}:{sessionId} para resetear). Retoma si hay sessionId.
export function useAgentChat(repo: AgentChatRepo, agentCode: string, initialSessionId: string | null, onSession: (id: string) => void) {
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [session, setSession] = useState<string | null>(initialSessionId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!initialSessionId) { setMsgs([]); return; }
    void repo.loadMessages(initialSessionId).then(setMsgs);
  }, [repo, initialSessionId]);
  async function send(text: string, doc?: AgentDoc, mode?: string, search?: boolean, locale?: string) {
    if (busy || text.trim() === "") return;
    setBusy(true); setError("");
    setMsgs((m) => [...m, { role: "user", content: text }]);
    const fresh = session === null;
    const r = await repo.send(agentCode, session, text, doc, mode, search, locale);
    if (r.ok) {
      setSession(r.sessionId);
      setMsgs((m) => [...m, { role: "assistant", content: r.reply, id: r.messageId, feedback: null }]);
      if (fresh) onSession(r.sessionId);
    } else setError(r.error);
    setBusy(false);
  }
  const setFeedback = (id: string, value: number) => {
    setMsgs((m) => m.map((x) => (x.id === id ? { ...x, feedback: value } : x)));
    void repo.feedback(id, value);
  };
  async function reload(sid: string) { setSession(sid); setMsgs(await repo.loadMessages(sid)); }
  return { msgs, busy, error, send, setFeedback, reload };
}
