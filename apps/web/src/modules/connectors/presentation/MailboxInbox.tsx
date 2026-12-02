import { useEffect, useState } from "react";
import { RefreshCw, PenSquare, Archive, Trash2, MailOpen } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMailboxInbox, type InboxMsg, type MailAction } from "@connectors/application/useMailboxInbox.hook";
import { InboxRowItem } from "@connectors/presentation/InboxRowItem";
import { InboxMessage } from "@connectors/presentation/InboxMessage";
import { MailboxCompose } from "@connectors/presentation/MailboxCompose";

// Bandeja estilo Gmail (tematizada con la marca): lista + acciones (archivar/borrar/leído/destacar) + leer + redactar.
export function MailboxInbox({ mailboxId }: { mailboxId: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { inbox, body, send, act } = useMailboxInbox();
  const [msgs, setMsgs] = useState<InboxMsg[]>([]); const [loading, setLoading] = useState(true); const [err, setErr] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<InboxMsg | null>(null); const [text, setText] = useState(""); const [bload, setBload] = useState(false);
  const [compose, setCompose] = useState(false); const [to0, setTo0] = useState(""); const [subj0, setSubj0] = useState("");
  const load = async () => { setLoading(true); const r = await inbox(mailboxId); setMsgs(r.messages); setErr(r.error); setLoading(false); };
  useEffect(() => { void load(); setOpen(null); setCompose(false); setSel(new Set()); }, [mailboxId]); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = (uid: string, p: Partial<InboxMsg>) => setMsgs((xs) => xs.map((x) => x.uid === uid ? { ...x, ...p } : x));
  const doAct = async (uid: string, a: MailAction) => {
    if (a === "delete" || a === "archive") setMsgs((xs) => xs.filter((x) => x.uid !== uid));
    else patch(uid, a === "read" ? { seen: true } : a === "unread" ? { seen: false } : { flagged: a === "star" });
    const e = await act(mailboxId, uid, a); if (e) { setErr(e); void load(); }
  };
  const openMsg = async (m: InboxMsg) => { setOpen(m); setText(""); setBload(true); setText(await body(mailboxId, m.uid)); setBload(false); if (!m.seen) { patch(m.uid, { seen: true }); void act(mailboxId, m.uid, "read"); } };
  const compose0 = (m: InboxMsg | null) => { setTo0(m ? m.from : ""); setSubj0(m ? "Re: " + m.subject : ""); setCompose(true); };
  const bulk = async (a: MailAction) => { const ids = [...sel]; setSel(new Set()); for (const uid of ids) await doAct(uid, a); };
  const toggleSel = (uid: string) => setSel((s) => { const n = new Set(s); if (n.has(uid)) n.delete(uid); else n.add(uid); return n; });
  const btn = "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-bold";
  if (open) return <InboxMessage m={open} body={text} loading={bload} onBack={() => setOpen(null)} onReply={() => compose0(open)} onAct={(a) => { void doAct(open.uid, a); if (a === "delete" || a === "archive") setOpen(null); }} />;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => void load()} className={`${btn} bg-secondary text-foreground`}><RefreshCw className="h-4 w-4" />{es ? "Actualizar" : "Refresh"}</button>
        <button type="button" onClick={() => compose0(null)} className={`${btn} bg-primary text-primary-foreground`}><PenSquare className="h-4 w-4" />{es ? "Redactar" : "Compose"}</button>
        {sel.size > 0 && (
          <>
            <span className="text-xs text-muted-foreground">{sel.size} {es ? "sel." : "sel."}</span>
            <button type="button" title={es ? "Archivar" : "Archive"} onClick={() => void bulk("archive")} className={`${btn} bg-secondary text-foreground`}><Archive className="h-4 w-4" /></button>
            <button type="button" title={es ? "Borrar" : "Delete"} onClick={() => void bulk("delete")} className={`${btn} bg-secondary text-foreground`}><Trash2 className="h-4 w-4" /></button>
            <button type="button" title={es ? "Marcar leído" : "Mark read"} onClick={() => void bulk("read")} className={`${btn} bg-secondary text-foreground`}><MailOpen className="h-4 w-4" /></button>
          </>
        )}
      </div>
      {compose && <MailboxCompose onSend={(to, subject, t) => send(mailboxId, to, subject, t)} onClose={() => setCompose(false)} to0={to0} subject0={subj0} />}
      {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
      {loading ? <p className="text-sm text-muted-foreground">…</p>
        : msgs.length === 0 ? <p className="text-sm text-muted-foreground">{es ? "Sin correos." : "No mail."}</p>
        : <div className="overflow-hidden rounded-lg border border-border">{msgs.map((m) => <InboxRowItem key={m.uid} m={m} selected={sel.has(m.uid)} onSelect={() => toggleSel(m.uid)} onOpen={() => void openMsg(m)} onAct={(a) => void doAct(m.uid, a)} />)}</div>}
    </div>
  );
}
