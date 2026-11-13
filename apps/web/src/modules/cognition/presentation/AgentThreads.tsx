import { Plus } from "lucide-react";
import type { AgentSession } from "@cognition/domain/agent-chat.types";

// Hilos (sesiones) del agente seleccionado: nuevo chat + lista para retomar. Estilo claude.ai.
export function AgentThreads({ sessions, current, onResume, onNew }: {
  sessions: readonly AgentSession[]; current: string | null; onResume: (id: string) => void; onNew: () => void;
}) {
  return (
    <div className="mb-1 ml-6 mr-2 space-y-0.5 border-l border-border pl-2">
      <button type="button" onClick={onNew}
        className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary">
        <Plus className="h-3.5 w-3.5" /> Nuevo chat
      </button>
      {sessions.map((s) => (
        <button key={s.id} type="button" onClick={() => onResume(s.id)} title={s.title ?? ""}
          className={`block w-full truncate rounded px-2 py-1 text-left text-xs ${current === s.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
          {s.title ?? new Date(s.lastActiveAt).toLocaleDateString()}
        </button>
      ))}
    </div>
  );
}
