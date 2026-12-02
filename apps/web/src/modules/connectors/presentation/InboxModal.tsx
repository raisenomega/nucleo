import { useState } from "react";
import { X, Archive, Trash2, Star, Reply } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { MailboxCompose } from "@connectors/presentation/MailboxCompose";
import type { InboxMsg, MailAction } from "@connectors/application/useMailboxInbox.hook";

// Modal de lectura: abre al dar clic en una fila. Leer + responder (con Enviar) DENTRO del mismo modal.
export function InboxModal({ m, body, loading, onClose, onAct, onSend }: {
  m: InboxMsg; body: string; loading: boolean; onClose: () => void;
  onAct: (a: MailAction) => void; onSend: (to: string, subject: string, text: string) => Promise<string>;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [replying, setReplying] = useState(false);
  const ico = "inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-foreground hover:bg-background";
  const act = (a: MailAction) => { onAct(a); if (a === "delete" || a === "archive") onClose(); };
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-2xl">
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 font-display text-lg font-bold text-foreground">{m.subject || (es ? "(sin asunto)" : "(no subject)")}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary"><X className="h-6 w-6" /></button>
        </div>
        <p className="text-xs text-muted-foreground">{m.from} · {m.date}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setReplying(true)} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"><Reply className="h-4 w-4" />{es ? "Responder" : "Reply"}</button>
          <button type="button" onClick={() => act("archive")} className={ico}><Archive className="h-4 w-4" />{es ? "Archivar" : "Archive"}</button>
          <button type="button" onClick={() => act("delete")} className={ico}><Trash2 className="h-4 w-4" />{es ? "Borrar" : "Delete"}</button>
          <button type="button" onClick={() => onAct(m.flagged ? "unstar" : "star")} className={ico}><Star className={`h-4 w-4 ${m.flagged ? "fill-accent text-accent" : ""}`} />{es ? "Destacar" : "Star"}</button>
        </div>
        <pre className="max-h-[50vh] overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-card p-3 text-sm text-foreground">{loading ? "…" : body}</pre>
        {replying && <MailboxCompose onSend={onSend} onClose={() => setReplying(false)} to0={m.from} subject0={"Re: " + m.subject} />}
      </div>
    </ScreenModal>
  );
}
