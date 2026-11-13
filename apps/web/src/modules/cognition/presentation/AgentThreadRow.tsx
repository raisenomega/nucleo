import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import type { AgentSession, AgentFolder } from "@cognition/domain/agent-chat.types";

// Fila de hilo: título (retomar) + menú "..." (renombrar / mover a carpeta / eliminar).
export function AgentThreadRow({ s, current, folders, onResume, onRename, onDelete, onMove }: {
  s: AgentSession; current: string | null; folders: readonly AgentFolder[];
  onResume: (id: string) => void; onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void; onMove: (id: string, folderId: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const rename = () => { const t = window.prompt("Nombre del hilo", s.title ?? ""); setOpen(false); if (t) onRename(s.id, t); };
  const del = () => { setOpen(false); if (window.confirm("¿Eliminar este hilo?")) onDelete(s.id); };
  const move = (f: string | null) => { setOpen(false); onMove(s.id, f); };
  return (
    <div className="group relative flex items-center">
      <button type="button" onClick={() => onResume(s.id)} title={s.title ?? ""}
        className={`flex-1 truncate rounded px-2 py-1 text-left text-xs ${current === s.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
        {s.title ?? new Date(s.lastActiveAt).toLocaleDateString()}
      </button>
      <button type="button" onClick={() => setOpen(!open)} className="rounded p-1 text-muted-foreground opacity-0 hover:bg-secondary group-hover:opacity-100">
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>
      {open && (
        <div className="absolute right-0 top-7 z-20 w-40 rounded-lg border border-border bg-card py-1 text-xs shadow-lg">
          <button type="button" onClick={rename} className="block w-full px-3 py-1.5 text-left text-foreground hover:bg-secondary">Renombrar</button>
          {folders.map((f) => <button key={f.id} type="button" onClick={() => move(f.id)} className="block w-full truncate px-3 py-1.5 text-left text-foreground hover:bg-secondary">→ {f.name}</button>)}
          {s.folderId && <button type="button" onClick={() => move(null)} className="block w-full px-3 py-1.5 text-left text-muted-foreground hover:bg-secondary">Quitar de carpeta</button>}
          <button type="button" onClick={del} className="block w-full px-3 py-1.5 text-left text-destructive hover:bg-secondary">Eliminar</button>
        </div>
      )}
    </div>
  );
}
