import { useState } from "react";
import { useAgentChat } from "@cognition/application/useAgentChat.hook";
import { supabaseAgentChatRepository } from "@cognition/infrastructure/supabase-agent-chat.repository";

// Chat del agente activo: historial + input. Montar con key={agentCode} para resetear por agente.
export function AgentChat({ agentCode }: { agentCode: string }) {
  const { msgs, busy, error, send } = useAgentChat(supabaseAgentChatRepository, agentCode);
  const [text, setText] = useState("");
  const submit = () => { const t = text.trim(); if (t === "") return; setText(""); void send(t); };
  return (
    <div className="mt-auto flex flex-col gap-3">
      <div className="max-h-80 space-y-2 overflow-y-auto">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <span className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{m.content}</span>
          </div>
        ))}
        {busy && <p className="text-xs text-muted-foreground">Pensando…</p>}
        {error !== "" && <p className="text-xs text-destructive">{error}</p>}
      </div>
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder="Escribí tu mensaje…" className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
        <button type="button" onClick={submit} disabled={busy}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">Enviar</button>
      </div>
    </div>
  );
}
