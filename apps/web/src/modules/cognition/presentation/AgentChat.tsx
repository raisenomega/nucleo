import { useEffect, useRef, useState } from "react";
import { useAgentChat } from "@cognition/application/useAgentChat.hook";
import { supabaseAgentChatRepository } from "@cognition/infrastructure/supabase-agent-chat.repository";

// Chat: mensajes que fluyen y hacen auto-scroll (área scrolleable) + input SIEMPRE abajo.
export function AgentChat({ agentCode, sessionId, onSession }: {
  agentCode: string; sessionId: string | null; onSession: (id: string) => void;
}) {
  const { msgs, busy, error, send } = useAgentChat(supabaseAgentChatRepository, agentCode, sessionId, onSession);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);
  const submit = () => { const t = text.trim(); if (t === "") return; setText(""); void send(t); };
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl space-y-3 px-4 py-5">
          {msgs.length === 0 && <p className="text-sm text-muted-foreground">Escribí para empezar la conversación.</p>}
          {msgs.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <div className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{m.content}</div>
            </div>
          ))}
          {busy && <p className="text-xs text-muted-foreground">Pensando…</p>}
          {error !== "" && <p className="text-xs text-destructive">{error}</p>}
          <div ref={end} />
        </div>
      </div>
      <div className="shrink-0 border-t border-border bg-background px-4 py-3">
        <div className="mx-auto flex w-full max-w-3xl gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
            placeholder="Escribí tu mensaje…" className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
          <button type="button" onClick={submit} disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">Enviar</button>
        </div>
      </div>
    </div>
  );
}
