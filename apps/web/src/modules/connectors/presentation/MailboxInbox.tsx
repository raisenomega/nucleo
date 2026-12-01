import { useEffect, useState } from "react";
import { RefreshCw, PenSquare } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMailboxInbox, type InboxMsg } from "@connectors/application/useMailboxInbox.hook";
import { MailboxCompose } from "@connectors/presentation/MailboxCompose";

// Bandeja de un buzón: lista (últimos 20) + abrir correo (cuerpo) + redactar/responder. Scope-aware por el Edge.
export function MailboxInbox({ mailboxId }: { mailboxId: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { inbox, body, send } = useMailboxInbox();
  const [msgs, setMsgs] = useState<InboxMsg[]>([]); const [loading, setLoading] = useState(true); const [err, setErr] = useState("");
  const [open, setOpen] = useState(""); const [text, setText] = useState(""); const [to0, setTo0] = useState(""); const [subj0, setSubj0] = useState(""); const [compose, setCompose] = useState(false);
  const load = async () => { setLoading(true); const r = await inbox(mailboxId); setMsgs(r.messages); setErr(r.error); setLoading(false); };
  useEffect(() => { void load(); setOpen(""); setCompose(false); }, [mailboxId]); // eslint-disable-line react-hooks/exhaustive-deps
  const expand = async (m: InboxMsg) => { if (open === m.uid) { setOpen(""); return; } setOpen(m.uid); setText("…"); setText(await body(mailboxId, m.uid)); };
  const onSend = (to: string, subject: string, t: string) => send(mailboxId, to, subject, t);
  const openCompose = (m: InboxMsg | null) => { setTo0(m ? m.from : ""); setSubj0(m ? "Re: " + m.subject : ""); setCompose(true); };
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button type="button" onClick={() => void load()} className="inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold text-foreground"><RefreshCw className="h-4 w-4" />{es ? "Actualizar" : "Refresh"}</button>
        <button type="button" onClick={() => openCompose(null)} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground"><PenSquare className="h-4 w-4" />{es ? "Redactar" : "Compose"}</button>
      </div>
      {compose && <MailboxCompose onSend={onSend} onClose={() => setCompose(false)} to0={to0} subject0={subj0} />}
      {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
      {loading ? <p className="text-sm text-muted-foreground">…</p>
        : msgs.length === 0 ? <p className="text-sm text-muted-foreground">{es ? "Sin correos." : "No mail."}</p>
        : <div className="divide-y divide-border rounded-lg border border-border">{msgs.map((m) => (
            <div key={m.uid} className="p-2">
              <button type="button" onClick={() => void expand(m)} className="w-full text-left">
                <p className={`truncate text-sm text-foreground ${m.seen ? "" : "font-bold"}`}>{m.subject || (es ? "(sin asunto)" : "(no subject)")}</p>
                <p className="truncate text-xs text-muted-foreground">{m.from} · {m.date}</p>
              </button>
              {open === m.uid && (
                <div className="mt-2 space-y-2">
                  <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded bg-secondary p-2 text-xs text-foreground">{text}</pre>
                  <button type="button" onClick={() => openCompose(m)} className="rounded-lg bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{es ? "Responder" : "Reply"}</button>
                </div>
              )}
            </div>))}
          </div>}
    </div>
  );
}
