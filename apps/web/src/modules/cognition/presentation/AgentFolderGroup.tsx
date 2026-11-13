import { useState } from "react";
import type { ReactNode } from "react";
import { ChevronRight, ChevronDown, Folder } from "lucide-react";
import type { AgentSession, AgentFolder } from "@cognition/domain/agent-chat.types";

// Carpeta colapsable: el header muestra nombre + conteo; al abrir revela SOLO los hilos de esa carpeta.
export function AgentFolderGroup({ folder, sessions, renderRow }: {
  folder: AgentFolder; sessions: readonly AgentSession[]; renderRow: (s: AgentSession) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const items = sessions.filter((s) => s.folderId === folder.id);
  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-1 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary">
        {open ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
        <Folder className="h-3.5 w-3.5 shrink-0" />
        <span className="flex-1 truncate text-left">{folder.name}</span>
        <span className="text-[10px] tabular-nums">{items.length}</span>
      </button>
      {open && <div className="ml-3 space-y-0.5">{items.map(renderRow)}</div>}
    </div>
  );
}
