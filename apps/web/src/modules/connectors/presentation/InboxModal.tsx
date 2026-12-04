import { useState } from "react";
import { X, Archive, Trash2, Star, Reply, Forward } from "lucide-react";
import { ScreenModal } from "@shared/components/ScreenModal";
import { useI18n } from "@shared/i18n";
import { MailboxReply } from "@connectors/presentation/MailboxReply";
import { QuotedBody } from "@connectors/presentation/QuotedBody";
import { HtmlBody } from "@connectors/presentation/HtmlBody";
import { AttachmentChips } from "@connectors/presentation/AttachmentChips";
import { MailboxMoveMenu } from "@connectors/presentation/MailboxMoveMenu";
import { useResolvedSignature } from "@connectors/application/useResolvedSignature.hook";
import type { InboxMsg, MailAction, Attach, AttMeta, FolderInfo } from "@connectors/application/useMailboxInbox.hook";

// Modal widescreen: lee UN correo (HTML enriquecido aislado o texto limpio) + adjuntos + barra fija abajo.
export function InboxModal({ m, mailboxId, body, html, attachments, fetchAtt, loading, folders, folder, onClose, onAct, onMove, onSend, onForward }: {
  m: InboxMsg; mailboxId: string; body: string; html: string; attachments: AttMeta[]; fetchAtt: (idx: number) => Promise<Attach | null>; loading: boolean; folders: FolderInfo[]; folder: string; onClose: () => void;
  onAct: (a: MailAction) => void; onMove: (target: string) => void; onSend: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onForward: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [mode, setMode] = useState<"read" | "reply" | "forward">("read");
  const [fwdAtts, setFwdAtts] = useState<Attach[]>([]);
  const sig = useResolvedSignature(mailboxId); // firma resuelta EAGER y estable al abrir (como ComposeModal) → consistente al responder/reenviar (R7c-2a); el toggle lazy dejaba la firma vacía
  const ico = "inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-foreground hover:bg-background";
  const act = (a: MailAction) => { onAct(a); if (a === "delete" || a === "archive") onClose(); };
  const startFwd = async () => { setFwdAtts((await Promise.all(attachments.map((x) => fetchAtt(x.idx)))).filter(Boolean) as Attach[]); setMode("forward"); };
  // Original citado para reenvío: cabecera + cuerpo (HTML si lo hay) — se adjunta como blockquote al enviar.
  const fwdOriginal = `<p>---------- ${es ? "Mensaje reenviado" : "Forwarded message"} ----------<br>${es ? "De" : "From"}: ${m.from}<br>${es ? "Asunto" : "Subject"}: ${m.subject}</p>${html || body.replace(/\n/g, "<br>")}`;
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-6xl">
      <div className="h-[88vh]">
        {mode !== "read" ? (
          sig === null ? <div className="flex h-full items-center justify-center text-sm text-muted-foreground">…</div>
          : <MailboxReply to0={mode === "reply" ? m.from : ""} subject0={(mode === "reply" ? "Re: " : "Fwd: ") + m.subject} original={mode === "reply" ? body : fwdOriginal} html0={sig} atts0={mode === "forward" ? fwdAtts : undefined} onSend={mode === "forward" ? onForward : onSend} onClose={() => setMode("read")} />
        ) : (
          <div className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-3 border-b border-border p-4">
              <div className="min-w-0">
                <h2 className="truncate font-display text-lg font-bold text-foreground">{m.subject || (es ? "(sin asunto)" : "(no subject)")}</h2>
                <p className="truncate text-sm font-bold text-foreground">{m.from || (es ? "(remitente desconocido)" : "(unknown sender)")}</p>
                <p className="truncate text-xs text-muted-foreground">{m.date}</p>
              </div>
              <button type="button" onClick={onClose} aria-label="Cerrar" className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary"><X className="h-6 w-6" /></button>
            </div>
            {loading ? <div className="flex-1 p-4"><span className="text-sm text-muted-foreground">…</span></div>
              : html ? <HtmlBody html={html} />
              : <div className="min-h-0 flex-1 overflow-y-auto p-4"><QuotedBody body={body} /></div>}
            {!loading && <AttachmentChips attachments={attachments} fetchAtt={fetchAtt} />}
            <div className="flex flex-wrap items-center gap-2 border-t border-border bg-card p-3">
              <button type="button" onClick={() => setMode("reply")} className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"><Reply className="h-4 w-4" />{es ? "Responder" : "Reply"}</button>
              <button type="button" onClick={() => void startFwd()} className={ico}><Forward className="h-4 w-4" />{es ? "Reenviar" : "Forward"}</button>
              <button type="button" onClick={() => act("archive")} className={ico}><Archive className="h-4 w-4" />{es ? "Archivar" : "Archive"}</button>
              <button type="button" onClick={() => act("delete")} className={ico}><Trash2 className="h-4 w-4" />{es ? "Borrar" : "Delete"}</button>
              <MailboxMoveMenu folders={folders} current={folder} onMove={(t) => { onMove(t); onClose(); }} className={ico} />
              <button type="button" onClick={() => onAct(m.flagged ? "unstar" : "star")} className={`${ico} ml-auto`}><Star className={`h-4 w-4 ${m.flagged ? "fill-accent text-accent" : ""}`} />{es ? "Destacar" : "Star"}</button>
            </div>
          </div>
        )}
      </div>
    </ScreenModal>
  );
}
