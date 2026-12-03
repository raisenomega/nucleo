import { useEffect, useState } from "react";
import { RefreshCw, Archive, Trash2, MailOpen } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMailboxInbox, type InboxMsg, type MailAction, type FolderInfo } from "@connectors/application/useMailboxInbox.hook";
import { inboxThreads } from "@connectors/application/inbox-threads";
import type { Thread } from "@connectors/application/group-threads";
import { InboxRowItem } from "@connectors/presentation/InboxRowItem";
import { InboxModal } from "@connectors/presentation/InboxModal";
import { MailboxFolders } from "@connectors/presentation/MailboxFolders";
import { ComposeModal } from "@connectors/presentation/ComposeModal";
import { MailContacts } from "@connectors/presentation/MailContacts";
import { MailCalendarView } from "@connectors/presentation/MailCalendarView";

// Correo estilo Gmail: rail de carpetas (Hostinger) + lista + leer/responder/redactar en modal. Actualizar arriba-derecha.
export function MailboxInbox({ mailboxId }: { mailboxId: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { inbox, folders, createFolder, body, send, act } = useMailboxInbox();
  const [flds, setFlds] = useState<FolderInfo[]>([]); const [folder, setFolder] = useState("INBOX");
  const [msgs, setMsgs] = useState<InboxMsg[]>([]); const [sent, setSent] = useState<InboxMsg[]>([]); const [loading, setLoading] = useState(true); const [err, setErr] = useState(""); const [page, setPage] = useState(0); const [total, setTotal] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<Thread | null>(null); const [composing, setComposing] = useState(false);
  const [contacts, setContacts] = useState(false); const [view, setView] = useState<"mail" | "calendar">("mail"); const [composeTo, setComposeTo] = useState("");
  const refreshFolders = () => void folders(mailboxId).then(setFlds); // recuenta las carpetas (STATUS) tras cada cambio
  const load = async (f = folder, p = page) => { setLoading(true); const r = await inbox(mailboxId, f, p); setMsgs(r.messages); setSent(r.sent); setTotal(r.total); setErr(r.error); setLoading(false); refreshFolders(); };
  useEffect(() => { setFolder("INBOX"); setPage(0); setOpen(null); setSel(new Set()); void load("INBOX", 0); }, [mailboxId]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (f: string) => { setView("mail"); setFolder(f); setPage(0); setSel(new Set()); setOpen(null); void load(f, 0); };
  const goPage = (p: number) => { setPage(p); void load(folder, p); };
  const patch = (uid: string, p: Partial<InboxMsg>) => setMsgs((xs) => xs.map((x) => x.uid === uid ? { ...x, ...p } : x));
  const doAct = async (uid: string, a: MailAction, skip = false) => {
    if (a === "delete" || a === "archive") setMsgs((xs) => xs.filter((x) => x.uid !== uid));
    else patch(uid, a === "read" ? { seen: true } : a === "unread" ? { seen: false } : { flagged: a === "star" });
    const e = await act(mailboxId, uid, a, folder); if (e) { setErr(e); void load(); } else if (!skip && a !== "star" && a !== "unstar") refreshFolders();
  };
  const anchorOf = (t: Thread) => t.members.find((x) => !x.mine) ?? t.root; // último recibido (acciones/no-leído)
  const openThread = (t: Thread) => { setOpen(t); const m = anchorOf(t); if (!m.seen) { patch(m.uid, { seen: true }); void act(mailboxId, m.uid, "read", folder).then(refreshFolders); } };
  const bulk = async (a: MailAction) => { const ids = [...sel]; setSel(new Set()); for (const uid of ids) await doAct(uid, a, true); if (a !== "star" && a !== "unstar") refreshFolders(); };
  const toggleSel = (uid: string) => setSel((s) => { const n = new Set(s); if (n.has(uid)) n.delete(uid); else n.add(uid); return n; });
  const onSend = (to: string, cc: string, bcc: string, subject: string, html: string, atts: Parameters<typeof send>[5]) => send(mailboxId, to, subject, html.replace(/<[^>]+>/g, " "), html, atts, cc, bcc);
  // Responder encadena el hilo: reenvía el Message-ID del correo abierto como in_reply_to (email-send → In-Reply-To/References).
  const onReply = (to: string, cc: string, bcc: string, subject: string, html: string, atts: Parameters<typeof send>[5]) => send(mailboxId, to, subject, html.replace(/<[^>]+>/g, " "), html, atts, cc, bcc, open?.root.messageId);
  const threads = inboxThreads(msgs, sent); // agrupa recibidos + enviados por conversación; respuestas en la misma fila
  const titleLabel = folder === "INBOX" ? (es ? "Bandeja de entrada" : "Inbox") : folder.replace(/^INBOX[./]/, "");
  const bb = "inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-sm font-bold text-foreground";
  return (
    <div className="flex flex-col gap-4 md:flex-row">
      <MailboxFolders folders={flds} current={folder} onSelect={pick} onCompose={() => { setView("mail"); setComposeTo(""); setComposing(true); }} onContacts={() => setContacts(true)} onCalendar={() => setView("calendar")} onCreateFolder={async (n, p) => { const e = await createFolder(mailboxId, n, p); if (!e) setFlds(await folders(mailboxId)); return e; }} />
      <div className="min-w-0 flex-1 space-y-2">{view === "calendar" ? <MailCalendarView send={(to, s, b) => send(mailboxId, to, s, b)} /> : (<>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-foreground">{titleLabel}</h3>
          {sel.size > 0 && <>
            <button type="button" title={es ? "Archivar" : "Archive"} onClick={() => void bulk("archive")} className={bb}><Archive className="h-4 w-4" /></button>
            <button type="button" title={es ? "Borrar" : "Delete"} onClick={() => void bulk("delete")} className={bb}><Trash2 className="h-4 w-4" /></button>
            <button type="button" title={es ? "Marcar leído" : "Mark read"} onClick={() => void bulk("read")} className={bb}><MailOpen className="h-4 w-4" /></button>
          </>}
          <button type="button" onClick={() => void load()} className={`${bb} ml-auto`}><RefreshCw className="h-4 w-4" />{es ? "Actualizar" : "Refresh"}</button>
        </div>
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        {loading ? <p className="text-sm text-muted-foreground">…</p>
          : msgs.length === 0 ? <p className="text-sm text-muted-foreground">{es ? "Sin correos." : "No mail."}</p>
          : <div className="overflow-hidden rounded-lg border border-border">{threads.map((t) => { const a = anchorOf(t); return <InboxRowItem key={a.uid} m={a} count={t.count} selected={sel.has(a.uid)} onSelect={() => toggleSel(a.uid)} onOpen={() => openThread(t)} onAct={(x) => void doAct(a.uid, x)} />; })}</div>}
        {total > 15 && <div className="flex items-center justify-center gap-3 pt-1 text-sm">
          <button type="button" disabled={page === 0} onClick={() => goPage(page - 1)} className="rounded-lg bg-secondary px-3 py-1 font-bold disabled:opacity-40">←</button>
          <span className="text-muted-foreground">{es ? "Página" : "Page"} {page + 1} / {Math.ceil(total / 15)}</span>
          <button type="button" disabled={(page + 1) * 15 >= total} onClick={() => goPage(page + 1)} className="rounded-lg bg-secondary px-3 py-1 font-bold disabled:opacity-40">→</button>
        </div>}
        </>)}
      </div>
      {open && <InboxModal thread={open} fetchBody={(uid, f) => body(mailboxId, uid, f ?? folder)} onClose={() => setOpen(null)} onAct={(a) => void doAct(anchorOf(open).uid, a)} onSend={onReply} />}
      {composing && <ComposeModal to0={composeTo} onClose={() => setComposing(false)} onSend={onSend} />}
      {contacts && <MailContacts onPick={(email) => { setView("mail"); setComposeTo(email); setComposing(true); }} onClose={() => setContacts(false)} />}
    </div>
  );
}
