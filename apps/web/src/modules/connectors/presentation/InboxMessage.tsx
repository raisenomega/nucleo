import { ArrowLeft, Archive, Trash2, Reply, Star } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { InboxMsg, MailAction } from "@connectors/application/useMailboxInbox.hook";

// Vista de lectura de un correo: barra de acciones (volver/archivar/borrar/destacar/responder) + cabecera + cuerpo.
export function InboxMessage({ m, body, loading, onBack, onAct, onReply }: {
  m: InboxMsg; body: string; loading: boolean; onBack: () => void; onAct: (a: MailAction) => void; onReply: () => void;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const ico = "inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-foreground hover:bg-background";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={onBack} className={ico}><ArrowLeft className="h-4 w-4" />{es ? "Volver" : "Back"}</button>
        <button type="button" onClick={() => onAct("archive")} className={ico}><Archive className="h-4 w-4" />{es ? "Archivar" : "Archive"}</button>
        <button type="button" onClick={() => onAct("delete")} className={ico}><Trash2 className="h-4 w-4" />{es ? "Borrar" : "Delete"}</button>
        <button type="button" onClick={() => onAct(m.flagged ? "unstar" : "star")} className={ico}><Star className={`h-4 w-4 ${m.flagged ? "fill-accent text-accent" : ""}`} />{es ? "Destacar" : "Star"}</button>
        <button type="button" onClick={onReply} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"><Reply className="h-4 w-4" />{es ? "Responder" : "Reply"}</button>
      </div>
      <div className="rounded-lg border border-border bg-card p-3">
        <p className="font-bold text-foreground">{m.subject || (es ? "(sin asunto)" : "(no subject)")}</p>
        <p className="text-xs text-muted-foreground">{m.from} · {m.date}</p>
        <pre className="mt-3 max-h-[60vh] overflow-auto whitespace-pre-wrap text-sm text-foreground">{loading ? "…" : body}</pre>
      </div>
    </div>
  );
}
