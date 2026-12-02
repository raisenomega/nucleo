import { useState } from "react";
import { X, Archive, Trash2, Star, Reply } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { MailboxCompose } from "@connectors/presentation/MailboxCompose";
import type { InboxMsg, MailAction } from "@connectors/application/useMailboxInbox.hook";

// Modal widescreen de lectura: cabecera arriba, cuerpo grande (fuente normal, scrollea), barra de acciones SIEMPRE abajo.
export function InboxModal({ m, body, loading, onClose, onAct, onSend }: {
  m: InboxMsg; body: string; loading: boolean; onClose: () => void;
  onAct: (a: MailAction) => void; onSend: (to: string, subject: string, text: string) => Promise<string>;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [replying, setReplying] = useState(false);
  const ico = "inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-foreground hover:bg-background";
  const act = (a: MailAction) => { onAct(a); if (a === "delete" || a === "archive") onClose(); };
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-5xl">
      <div className="flex h-[85vh] flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-border p-4">
          <div className="min-w-0">
            <h2 className="truncate font-display text-lg font-bold text-foreground">{m.subject || (es ? "(sin asunto)" : "(no subject)")}</h2>
            <p className="truncate text-xs text-muted-foreground">{m.from} · {m.date}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary"><X className="h-6 w-6" /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">{loading ? "…" : body}</div>
          {replying && <div className="mt-4 border-t border-border pt-4"><MailboxCompose onSend={onSend} onClose={() => setReplying(false)} to0={m.from} subject0={"Re: " + m.subject} /></div>}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-border bg-card p-3">
          <button type="button" onClick={() => setReplying(true)} className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"><Reply className="h-4 w-4" />{es ? "Responder" : "Reply"}</button>
          <button type="button" onClick={() => act("archive")} className={ico}><Archive className="h-4 w-4" />{es ? "Archivar" : "Archive"}</button>
          <button type="button" onClick={() => act("delete")} className={ico}><Trash2 className="h-4 w-4" />{es ? "Borrar" : "Delete"}</button>
          <button type="button" onClick={() => onAct(m.flagged ? "unstar" : "star")} className={`${ico} ml-auto`}><Star className={`h-4 w-4 ${m.flagged ? "fill-accent text-accent" : ""}`} />{es ? "Destacar" : "Star"}</button>
        </div>
      </div>
    </ScreenModal>
  );
}
