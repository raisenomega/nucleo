import { useEffect, useRef } from "react";
import { useAgentChat } from "@cognition/application/useAgentChat.hook";
import { supabaseAgentChatRepository } from "@cognition/infrastructure/supabase-agent-chat.repository";
import { AgentMarkdown } from "@cognition/presentation/AgentMarkdown";
import { AgentComposer } from "@cognition/presentation/AgentComposer";

// Respuesta renderizada (markdown, transparente); pregunta del usuario en burbuja blanca/borde negro.
export function AgentChat({ agentCode, sessionId, onSession, onNewChat }: {
  agentCode: string; sessionId: string | null; onSession: (id: string) => void; onNewChat: () => void;
}) {
  const { msgs, busy, error, send } = useAgentChat(supabaseAgentChatRepository, agentCode, sessionId, onSession);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-5">
          {msgs.length === 0 && <p className="text-sm text-muted-foreground">Escribí para empezar la conversación.</p>}
          {msgs.map((m, i) => (m.role === "user"
            ? <div key={i} className="flex justify-end"><div className="max-w-[85%] whitespace-pre-wrap rounded-lg border border-foreground bg-background px-3 py-2 text-sm text-foreground">{m.content}</div></div>
            : <div key={i} className="text-foreground"><AgentMarkdown text={m.content} /></div>))}
          {busy && <p className="text-xs text-muted-foreground">Pensando…</p>}
          {error !== "" && <p className="text-xs text-destructive">{error}</p>}
          <div ref={end} />
        </div>
      </div>
      <AgentComposer busy={busy} onSend={(t) => void send(t)} onNewChat={onNewChat} />
    </div>
  );
}
