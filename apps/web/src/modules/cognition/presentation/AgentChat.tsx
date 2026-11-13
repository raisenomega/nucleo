import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { useAgentChat } from "@cognition/application/useAgentChat.hook";
import { supabaseAgentChatRepository } from "@cognition/infrastructure/supabase-agent-chat.repository";
import { AgentReply } from "@cognition/presentation/AgentReply";
import { AgentComposer } from "@cognition/presentation/AgentComposer";

// Respuesta renderizada + 👍/👎; pregunta del usuario en burbuja blanca/borde negro.
export function AgentChat({ agentCode, sessionId, onSession, onNewChat }: {
  agentCode: string; sessionId: string | null; onSession: (id: string) => void; onNewChat: () => void;
}) {
  const { msgs, busy, error, send, setFeedback } = useAgentChat(supabaseAgentChatRepository, agentCode, sessionId, onSession);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-5">
          {msgs.length === 0 && <p className="text-sm text-muted-foreground">Escribí para empezar la conversación.</p>}
          {msgs.map((m, i) => (m.role === "user"
            ? <div key={i} className="flex justify-end"><div className="max-w-[85%] whitespace-pre-wrap rounded-lg border border-foreground bg-background px-3 py-2 text-sm text-foreground">{m.content}</div></div>
            : <AgentReply key={i} m={m} onFeedback={(v) => { if (m.id) setFeedback(m.id, v); }} />))}
          {busy && <p className="text-xs text-muted-foreground">Pensando…</p>}
          {error !== "" && <div className="flex items-start gap-2 rounded-lg border border-destructive bg-card px-3 py-2 text-xs text-destructive"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>{error}</span></div>}
          <div ref={end} />
        </div>
      </div>
      <AgentComposer busy={busy} onSend={(t, doc) => void send(t, doc)} onNewChat={onNewChat} />
    </div>
  );
}
