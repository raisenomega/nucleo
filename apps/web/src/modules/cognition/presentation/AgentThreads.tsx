import { useState } from "react";
import { Plus, FolderPlus, Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { AgentSession, AgentFolder } from "@cognition/domain/agent-chat.types";
import { AgentThreadRow } from "@cognition/presentation/AgentThreadRow";
import { AgentFolderGroup } from "@cognition/presentation/AgentFolderGroup";

// Hilos del agente: nuevo chat + nueva carpeta (inline, máx 25) + grupos por carpeta + hilos sueltos.
export function AgentThreads({ sessions, folders, current, onResume, onNew, onRename, onDelete, onCreateFolder, onMove, onPin }: {
  sessions: readonly AgentSession[]; folders: readonly AgentFolder[]; current: string | null;
  onResume: (id: string) => void; onNew: () => void; onRename: (id: string, t: string) => void;
  onDelete: (id: string) => void; onCreateFolder: (name: string) => void;
  onMove: (id: string, f: string | null) => void; onPin: (id: string, pinned: boolean) => void;
}) {
  const { t } = useI18n();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const create = () => { const n = name.trim(); if (n) onCreateFolder(n); setName(""); setCreating(false); };
  const row = (s: AgentSession) => (
    <AgentThreadRow key={s.id} s={s} current={current} folders={folders}
      onResume={onResume} onRename={onRename} onDelete={onDelete} onMove={onMove} onPin={onPin} />
  );
  return (
    <div className="mb-1 ml-6 mr-2 space-y-0.5 border-l border-border pl-2">
      <div className="flex gap-1">
        <button type="button" onClick={onNew} className="flex flex-1 items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary">
          <Plus className="h-3.5 w-3.5" /> {t("agNewChat")}
        </button>
        <button type="button" onClick={() => setCreating(true)} className="flex items-center gap-1 whitespace-nowrap rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary">
          <FolderPlus className="h-3.5 w-3.5 shrink-0" /> {t("agNewFolder")}
        </button>
      </div>
      {creating && (
        <div className="flex items-center gap-1 px-1">
          <input autoFocus value={name} maxLength={25} onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") create(); if (e.key === "Escape") setCreating(false); }}
            placeholder={t("agFolderNamePh")} className="min-w-0 flex-1 rounded border border-border bg-background px-2 py-1 text-xs text-foreground" />
          <button type="button" onClick={create} title={t("agCreate")} className="rounded p-1 text-accent hover:bg-secondary"><Check className="h-3.5 w-3.5" /></button>
        </div>
      )}
      {folders.map((f) => (
        <AgentFolderGroup key={f.id} folder={f} sessions={sessions} renderRow={row} />
      ))}
      {sessions.filter((s) => !s.folderId).map(row)}
    </div>
  );
}
