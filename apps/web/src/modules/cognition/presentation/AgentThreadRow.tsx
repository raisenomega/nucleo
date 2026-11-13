import { useState } from "react";
import { MoreHorizontal, Pin, Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { AgentSession, AgentFolder } from "@cognition/domain/agent-chat.types";

// Fila de hilo: retomar / renombrar inline (sin diálogo) / menú "..." (destacar / mover / eliminar).
export function AgentThreadRow({ s, current, folders, onResume, onRename, onDelete, onMove, onPin }: {
  s: AgentSession; current: string | null; folders: readonly AgentFolder[];
  onResume: (id: string) => void; onRename: (id: string, title: string) => void; onDelete: (id: string) => void;
  onMove: (id: string, folderId: string | null) => void; onPin: (id: string, pinned: boolean) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(s.title ?? "");
  const save = () => { const v = name.trim(); setEditing(false); if (v && v !== s.title) onRename(s.id, v); };
  const startRename = () => { setOpen(false); setName(s.title ?? ""); setEditing(true); };
  const del = () => { setOpen(false); if (window.confirm(t("agDeleteThreadConfirm"))) onDelete(s.id); };
  const move = (f: string | null) => { setOpen(false); onMove(s.id, f); };
  const it = "block w-full truncate px-3 py-1.5 text-left hover:bg-secondary";
  if (editing) return (
    <div className="flex items-center gap-1 px-1">
      <input autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)} onBlur={save}
        onKeyDown={(e) => { if (e.key === "Enter") save(); if (e.key === "Escape") setEditing(false); }}
        className="min-w-0 flex-1 rounded border border-border bg-background px-2 py-1 text-xs text-foreground" />
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={save} title={t("save")} className="rounded p-1 text-accent hover:bg-secondary"><Check className="h-3.5 w-3.5" /></button>
    </div>
  );
  return (
    <div className="group relative flex items-center">
      <button type="button" onClick={() => onResume(s.id)} title={s.title ?? ""}
        className={`flex-1 truncate rounded px-2 py-1 text-left text-xs ${current === s.id ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
        {s.pinned && <Pin className="mr-1 inline h-3 w-3 fill-current text-destructive" />}{s.title ?? new Date(s.lastActiveAt).toLocaleDateString()}
      </button>
      <button type="button" onClick={() => setOpen(!open)} className="rounded p-1 text-muted-foreground opacity-0 hover:bg-secondary group-hover:opacity-100"><MoreHorizontal className="h-3.5 w-3.5" /></button>
      {open && (
        <div className="absolute right-0 top-7 z-20 w-44 rounded-lg border border-border bg-card py-1 text-xs shadow-lg">
          <button type="button" onClick={startRename} className={`${it} text-foreground`}>{t("agRename")}</button>
          <button type="button" onClick={() => { setOpen(false); onPin(s.id, !s.pinned); }} className={`${it} ${s.pinned ? "text-destructive" : "text-foreground"}`}>{s.pinned ? t("agUnpin") : t("agPin")}</button>
          <p className="px-3 pt-1 text-[10px] uppercase text-muted-foreground">{t("agMoveToFolder")}</p>
          {folders.length === 0 && <p className="px-3 pb-1 text-[10px] text-muted-foreground">{t("agCreateFolderHint")}</p>}
          {folders.map((f) => <button key={f.id} type="button" onClick={() => move(f.id)} className={`${it} text-foreground`}>→ {f.name}</button>)}
          {s.folderId && <button type="button" onClick={() => move(null)} className={`${it} text-muted-foreground`}>{t("agRemoveFromFolder")}</button>}
          <button type="button" onClick={del} className={`${it} text-destructive`}>{t("delete")}</button>
        </div>
      )}
    </div>
  );
}
