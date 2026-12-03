import { Star, Archive, Trash2, MailOpen, Mail } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { InboxMsg, MailAction } from "@connectors/application/useMailboxInbox.hook";

// Fila estilo Gmail: casilla + ⭐ + remitente (negrita si no leído) + asunto + fecha; acciones al hover.
export function InboxRowItem({ m, count = 1, selected, onSelect, onOpen, onAct }: {
  m: InboxMsg; count?: number; selected: boolean; onSelect: () => void; onOpen: () => void; onAct: (a: MailAction) => void;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  const unread = !m.seen;
  const ico = "rounded p-1 text-muted-foreground hover:bg-background hover:text-foreground";
  return (
    <div onClick={onOpen} className={`group flex cursor-pointer items-center gap-2 border-b border-border px-2 py-2 text-sm hover:bg-secondary ${unread ? "bg-primary/5" : "bg-card"}`}>
      <input type="checkbox" checked={selected} onClick={stop} onChange={onSelect} className="h-4 w-4 shrink-0" />
      <button type="button" aria-label="star" onClick={(e) => { stop(e); onAct(m.flagged ? "unstar" : "star"); }} className="shrink-0">
        <Star className={`h-4 w-4 ${m.flagged ? "fill-accent text-accent" : "text-muted-foreground"}`} />
      </button>
      <span className={`flex w-32 shrink-0 items-center gap-1 truncate md:w-40 ${unread ? "font-bold text-foreground" : "text-foreground"}`}>
        <span className="truncate">{m.from || "—"}</span>
        {count > 1 && <span className="inline-flex h-5 min-w-[1.25rem] shrink-0 items-center justify-center rounded-full border border-border bg-secondary px-1.5 text-xs font-semibold leading-none text-foreground">{count}</span>}
      </span>
      <span className={`min-w-0 flex-1 truncate ${unread ? "font-bold text-foreground" : "text-muted-foreground"}`}>{m.subject || (es ? "(sin asunto)" : "(no subject)")}</span>
      <span className="ml-auto shrink-0 text-xs text-muted-foreground group-hover:hidden">{m.date?.slice(0, 16)}</span>
      <div className="ml-auto hidden shrink-0 items-center gap-0.5 group-hover:flex" onClick={stop}>
        <button type="button" title={es ? "Archivar" : "Archive"} onClick={() => onAct("archive")} className={ico}><Archive className="h-4 w-4" /></button>
        <button type="button" title={es ? "Borrar" : "Delete"} onClick={() => onAct("delete")} className={ico}><Trash2 className="h-4 w-4" /></button>
        <button type="button" title={unread ? (es ? "Marcar leído" : "Mark read") : (es ? "Marcar no leído" : "Mark unread")} onClick={() => onAct(unread ? "read" : "unread")} className={ico}>{unread ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}</button>
      </div>
    </div>
  );
}
