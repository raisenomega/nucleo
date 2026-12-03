import { useState } from "react";
import { PenSquare, Inbox, Send, FileEdit, AlertOctagon, Trash2, Archive, Folder, Plus, Users, CalendarDays } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { NewFolderModal } from "@connectors/presentation/NewFolderModal";
import type { FolderInfo } from "@connectors/application/useMailboxInbox.hook";

// Clasifica una carpeta IMAP por su flag especial (\Sent, \Trash…) o por su nombre.
export function folderKind(f: FolderInfo): string {
  const fl = f.flags; const n = f.name.toLowerCase();
  if (f.name === "INBOX") return "inbox";
  if (/\\Sent/i.test(fl) || /(^|[./])sent/.test(n)) return "sent";
  if (/\\Drafts/i.test(fl) || /draft/.test(n)) return "drafts";
  if (/\\Junk/i.test(fl) || /(spam|junk)/.test(n)) return "spam";
  if (/\\Trash/i.test(fl) || /(trash|papelera|deleted)/.test(n)) return "trash";
  if (/\\Archive/i.test(fl) || /archiv/.test(n)) return "archive";
  return "custom";
}
const ICON: Record<string, typeof Inbox> = { inbox: Inbox, drafts: FileEdit, sent: Send, spam: AlertOctagon, trash: Trash2, archive: Archive };

// Rail de carpetas estilo Gmail + crear carpeta (Carpetas +).
export function MailboxFolders({ folders, current, onSelect, onCompose, onCreateFolder, onContacts, onCalendar }: {
  folders: FolderInfo[]; current: string; onSelect: (name: string) => void; onCompose: () => void; onCreateFolder: (name: string, parent?: string) => Promise<string>; onContacts: () => void; onCalendar: () => void;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [nf, setNf] = useState(false);
  const label: Record<string, string> = { inbox: es ? "Bandeja de entrada" : "Inbox", drafts: es ? "Borradores" : "Drafts", sent: es ? "Enviados" : "Sent", spam: "Spam", trash: es ? "Papelera" : "Trash", archive: es ? "Archivo" : "Archive" };
  const custom = folders.filter((f) => folderKind(f) === "custom");
  // Estilo Gmail: Bandeja de entrada y Borradores muestran su total (fijo); el resto solo no-leídos
  // (nada si está todo leído). El número va en negrita/color cuando hay no-leídos.
  const row = (f: FolderInfo, lab: string, Icon: typeof Inbox) => {
    const k = folderKind(f); const showTotal = k === "inbox" || k === "drafts";
    const n = showTotal ? f.total : f.unseen; const cls = showTotal && f.unseen === 0 ? "text-muted-foreground" : "font-bold text-primary";
    return (
      <button key={f.name} type="button" onClick={() => onSelect(f.name)} className={`flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm ${current === f.name ? "bg-primary/10 font-bold text-foreground" : "text-foreground hover:bg-secondary"}`}>
        <Icon className="h-4 w-4 shrink-0" /><span className="flex-1 truncate text-left">{lab}</span>
        {n > 0 ? <span className={`shrink-0 text-xs ${cls}`}>{n}</span> : null}
      </button>
    );
  };
  return (
    <div className="w-full shrink-0 space-y-1 md:w-52">
      <button type="button" onClick={onCompose} className="mb-2 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow"><PenSquare className="h-4 w-4" />{es ? "Nuevo mensaje" : "Compose"}</button>
      {["inbox", "drafts", "sent", "spam", "trash", "archive"].map((k) => { const f = folders.find((x) => folderKind(x) === k); return f ? row(f, label[k] ?? k, ICON[k] ?? Folder) : null; })}
      <div className="flex items-center justify-between px-3 pt-2">
        <p className="text-xs font-bold uppercase text-muted-foreground">{es ? "Carpetas" : "Folders"}</p>
        <button type="button" onClick={() => setNf(true)} title={es ? "Crear carpeta" : "New folder"} className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><Plus className="h-4 w-4" /></button>
      </div>
      {custom.map((f) => row(f, f.name.replace(/^INBOX[./]/, ""), Folder))}
      <div className="mt-2 space-y-1 border-t border-border pt-2">
        <button type="button" onClick={onContacts} className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-foreground hover:bg-secondary"><Users className="h-4 w-4 shrink-0" />{es ? "Contactos" : "Contacts"}</button>
        <button type="button" onClick={onCalendar} className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-foreground hover:bg-secondary"><CalendarDays className="h-4 w-4 shrink-0" />{es ? "Calendario" : "Calendar"}</button>
      </div>
      {nf && <NewFolderModal folders={folders} onCreate={onCreateFolder} onClose={() => setNf(false)} />}
    </div>
  );
}
