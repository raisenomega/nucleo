import { useState } from "react";
import { Plus, MoreHorizontal } from "lucide-react";
import type { AgentSession } from "@cognition/domain/agent-chat.types";

// Hilos del agente: nuevo chat + lista + menú "..." (renombrar / eliminar). Estilo claude.ai.
export function AgentThreads({ sessions, current, onResume, onNew, onRename, onDelete }: {
  sessions: readonly AgentSession[]; current: string | null; onResume: (id: string) => void;
  onNew: () => void; onRename: (id: string, title: string) => void; onDelete: (id: string) => void;
}) {
  const [menu, setMenu] = useState("");
  const rename = (s: AgentSession) => { const t = window.prompt("Nombre del hilo", s.title ?? ""); setMenu(""); if (t) onRename(s.id, t); };
  const del = (id: string) => { setMenu(""); if (window.confirm("¿Eliminar este hilo?")) onDelete(id); };
  return (
    <div className="mb-1 ml-6 mr-2 space-y-0.5 border-l border-border pl-2">
      <button type="button" onClick={onNew} className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary">
        <Plus className="h-3.5 w-3.5" /> Nuevo chat
      </button>
      {sessions.map((s) => (
        <div key={s.id} className="group relative flex items-center">
          <button type="button" onClick={() => onResume(s.id)} title={s.title ?? ""}
            className={`flex-1 truncate rounded px-2 py-1 text-left text-xs ${current === s.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
            {s.title ?? new Date(s.lastActiveAt).toLocaleDateString()}
          </button>
          <button type="button" onClick={() => setMenu(menu === s.id ? "" : s.id)} className="rounded p-1 text-muted-foreground opacity-0 hover:bg-secondary group-hover:opacity-100">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
          {menu === s.id && (
            <div className="absolute right-0 top-7 z-20 w-32 rounded-lg border border-border bg-card py-1 text-xs shadow-lg">
              <button type="button" onClick={() => rename(s)} className="block w-full px-3 py-1.5 text-left text-foreground hover:bg-secondary">Renombrar</button>
              <button type="button" onClick={() => del(s.id)} className="block w-full px-3 py-1.5 text-left text-destructive hover:bg-secondary">Eliminar</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
