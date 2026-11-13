import { useState } from "react";
import { MoreHorizontal, Pin } from "lucide-react";
import type { AgentSession, AgentFolder } from "@cognition/domain/agent-chat.types";

// Fila de hilo: título (retomar) + menú "..." (renombrar / destacar / mover a carpeta / eliminar).
export function AgentThreadRow({ s, current, folders, onResume, onRename, onDelete, onMove, onPin }: {
  s: AgentSession; current: string | null; folders: readonly AgentFolder[];
  onResume: (id: string) => void; onRename: (id: string, title: string) => void; onDelete: (id: string) => void;
  onMove: (id: string, folderId: string | null) => void; onPin: (id: string, pinned: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const rename = () => { const t = window.prompt("Nombre del hilo", s.title ?? ""); setOpen(false); if (t) onRename(s.id, t); };
  const del = () => { setOpen(false); if (window.confirm("¿Eliminar este hilo?")) onDelete(s.id); };
  const move = (f: string | null) => { setOpen(false); onMove(s.id, f); };
  const it = "block w-full truncate px-3 py-1.5 text-left hover:bg-secondary";
  return (
    <div className="group relative flex items-center">
      <button type="button" onClick={() => onResume(s.id)} title={s.title ?? ""}
        className={`flex-1 truncate rounded px-2 py-1 text-left text-xs ${current === s.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
        {s.pinned && <Pin className="mr-1 inline h-3 w-3" />}{s.title ?? new Date(s.lastActiveAt).toLocaleDateString()}
      </button>
      <button type="button" onClick={() => setOpen(!open)} className="rounded p-1 text-muted-foreground opacity-0 hover:bg-secondary group-hover:opacity-100"><MoreHorizontal className="h-3.5 w-3.5" /></button>
      {open && (
        <div className="absolute right-0 top-7 z-20 w-44 rounded-lg border border-border bg-card py-1 text-xs shadow-lg">
          <button type="button" onClick={rename} className={`${it} text-foreground`}>Renombrar</button>
          <button type="button" onClick={() => { setOpen(false); onPin(s.id, !s.pinned); }} className={`${it} text-foreground`}>{s.pinned ? "Quitar destacado" : "Destacar"}</button>
          <p className="px-3 pt-1 text-[10px] uppercase text-muted-foreground">Mover a carpeta</p>
          {folders.length === 0 && <p className="px-3 pb-1 text-[10px] text-muted-foreground">— crea una carpeta —</p>}
          {folders.map((f) => <button key={f.id} type="button" onClick={() => move(f.id)} className={`${it} text-foreground`}>→ {f.name}</button>)}
          {s.folderId && <button type="button" onClick={() => move(null)} className={`${it} text-muted-foreground`}>Quitar de carpeta</button>}
          <button type="button" onClick={del} className={`${it} text-destructive`}>Eliminar</button>
        </div>
      )}
    </div>
  );
}
