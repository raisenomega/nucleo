import { Plus, FolderPlus } from "lucide-react";
import type { AgentSession, AgentFolder } from "@cognition/domain/agent-chat.types";
import { AgentThreadRow } from "@cognition/presentation/AgentThreadRow";

// Hilos del agente: nuevo chat + nueva carpeta + grupos por carpeta + hilos sueltos.
export function AgentThreads({ sessions, folders, current, onResume, onNew, onRename, onDelete, onCreateFolder, onMove }: {
  sessions: readonly AgentSession[]; folders: readonly AgentFolder[]; current: string | null;
  onResume: (id: string) => void; onNew: () => void; onRename: (id: string, t: string) => void;
  onDelete: (id: string) => void; onCreateFolder: (name: string) => void; onMove: (id: string, f: string | null) => void;
}) {
  const row = (s: AgentSession) => (
    <AgentThreadRow key={s.id} s={s} current={current} folders={folders}
      onResume={onResume} onRename={onRename} onDelete={onDelete} onMove={onMove} />
  );
  const newFolder = () => { const n = window.prompt("Nombre de la carpeta"); if (n) onCreateFolder(n); };
  return (
    <div className="mb-1 ml-6 mr-2 space-y-0.5 border-l border-border pl-2">
      <div className="flex gap-1">
        <button type="button" onClick={onNew} className="flex flex-1 items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary">
          <Plus className="h-3.5 w-3.5" /> Nuevo chat
        </button>
        <button type="button" onClick={newFolder} title="Nueva carpeta" className="rounded p-1 text-muted-foreground hover:bg-secondary">
          <FolderPlus className="h-3.5 w-3.5" />
        </button>
      </div>
      {folders.map((f) => (
        <div key={f.id}>
          <p className="truncate px-2 pt-1 text-[10px] font-bold uppercase text-muted-foreground">{f.name}</p>
          {sessions.filter((s) => s.folderId === f.id).map(row)}
        </div>
      ))}
      {sessions.filter((s) => !s.folderId).map(row)}
    </div>
  );
}
