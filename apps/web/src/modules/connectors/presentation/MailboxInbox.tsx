import { useEffect, useState } from "react";
import { RefreshCw, Archive, Trash2, MailOpen, Settings, ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMailboxInbox, type InboxMsg, type MailAction, type FolderInfo, type AttMeta } from "@connectors/application/useMailboxInbox.hook";
import { InboxRowItem } from "@connectors/presentation/InboxRowItem";
import { InboxModal } from "@connectors/presentation/InboxModal";
import { MailboxFolders } from "@connectors/presentation/MailboxFolders";
import { MailSearch } from "@connectors/presentation/MailSearch";
import { ComposeModal } from "@connectors/presentation/ComposeModal";
import { DraftComposeModal } from "@connectors/presentation/DraftComposeModal";
import { MailContacts } from "@connectors/presentation/MailContacts";
import { MailCalendarView } from "@connectors/presentation/MailCalendarView";

// Correo estilo Gmail: rail de carpetas + lista (un correo por fila, sin hilos) + leer/responder/redactar en modal.
export function MailboxInbox({ mailboxId, onConfig }: { mailboxId: string; onConfig?: () => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { inbox, search, folders, createFolder, body, attachment, send, saveDraft, act, move } = useMailboxInbox();
  const [flds, setFlds] = useState<FolderInfo[]>([]); const [folder, setFolder] = useState("INBOX");
  const [msgs, setMsgs] = useState<InboxMsg[]>([]); const [loading, setLoading] = useState(true); const [err, setErr] = useState(""); const [page, setPage] = useState(0); const [total, setTotal] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<InboxMsg | null>(null); const [text, setText] = useState(""); const [html, setHtml] = useState(""); const [atts, setAtts] = useState<AttMeta[]>([]); const [bload, setBload] = useState(false); const [composing, setComposing] = useState(false);
  const [contacts, setContacts] = useState(false); const [view, setView] = useState<"mail" | "calendar">("mail"); const [composeTo, setComposeTo] = useState(""); const [q, setQ] = useState(""); const [editDraft, setEditDraft] = useState<InboxMsg | null>(null);
  const refreshFolders = () => void folders(mailboxId).then(setFlds); // recuenta las carpetas (STATUS) tras cada cambio
  const load = async (f = folder, p = page) => { setLoading(true); const r = await inbox(mailboxId, f, p); setMsgs(r.messages); setTotal(r.total); setErr(r.error); setLoading(false); refreshFolders(); };
  useEffect(() => { setFolder("INBOX"); setPage(0); setOpen(null); setSel(new Set()); setQ(""); void load("INBOX", 0); }, [mailboxId]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (f: string) => { setView("mail"); setFolder(f); setPage(0); setSel(new Set()); setOpen(null); setQ(""); void load(f, 0); };
  const goPage = (p: number) => { setPage(p); if (q) void runSearch(q, p); else void load(folder, p); };
  const runSearch = async (query: string, p = 0) => { setQ(query); setLoading(true); const r = await search(mailboxId, query, folder, p); setMsgs(r.messages); setTotal(r.total); setErr(r.error); setPage(p); setLoading(false); };
  const clearSearch = () => { setQ(""); void load(folder, 0); };
  const patch = (uid: string, p: Partial<InboxMsg>) => setMsgs((xs) => xs.map((x) => x.uid === uid ? { ...x, ...p } : x));
  const doAct = async (uid: string, a: MailAction, skip = false) => {
    if (a === "delete" || a === "archive") setMsgs((xs) => xs.filter((x) => x.uid !== uid));
    else patch(uid, a === "read" ? { seen: true } : a === "unread" ? { seen: false } : { flagged: a === "star" });
    const e = await act(mailboxId, uid, a, folder); if (e) { setErr(e); void load(); } else if (!skip && a !== "star" && a !== "unstar") refreshFolders();
  };
  const openMsg = async (m: InboxMsg) => { if (/\\Drafts/i.test(flds.find((f) => f.name === folder)?.flags ?? "") || /draft|borrador/i.test(folder)) { setEditDraft(m); return; } setOpen(m); setText(""); setHtml(""); setAtts([]); setBload(true); const r = await body(mailboxId, m.uid, folder); setText(r.text); setHtml(r.html); setAtts(r.attachments); setBload(false); if (!m.seen) { patch(m.uid, { seen: true }); void act(mailboxId, m.uid, "read", folder).then(refreshFolders); } };
  const fetchAtt = (idx: number) => open ? attachment(mailboxId, open.uid, idx, folder) : Promise.resolve(null);
  const bulk = async (a: MailAction) => { const ids = [...sel]; setSel(new Set()); for (const uid of ids) await doAct(uid, a, true); if (a !== "star" && a !== "unstar") refreshFolders(); };
  const toggleSel = (uid: string) => setSel((s) => { const n = new Set(s); if (n.has(uid)) n.delete(uid); else n.add(uid); return n; });
  const onSend = (to: string, cc: string, bcc: string, subject: string, html: string, atts: Parameters<typeof send>[5]) => send(mailboxId, to, subject, html.replace(/<[^>]+>/g, " "), html, atts, cc, bcc);
  // Responder encadena el hilo para el destinatario: reenvía el Message-ID del correo abierto como in_reply_to.
  const onReply = (to: string, cc: string, bcc: string, subject: string, html: string, atts: Parameters<typeof send>[5]) => send(mailboxId, to, subject, html.replace(/<[^>]+>/g, " "), html, atts, cc, bcc, open?.messageId, open?.references);
  const titleLabel = q ? `${es ? "Resultados" : "Results"}: ${q}` : folder === "INBOX" ? (es ? "Bandeja de entrada" : "Inbox") : folder.replace(/^INBOX[./]/, "");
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
          <div className="ml-auto flex items-center gap-2"><MailSearch onSearch={(query) => void runSearch(query)} onClear={clearSearch} /><button type="button" onClick={() => void load()} className={bb}><RefreshCw className="h-4 w-4" />{es ? "Actualizar" : "Refresh"}</button>{onConfig && <button type="button" onClick={onConfig} title={es ? "Configuración de firma" : "Signature settings"} className={bb}><Settings className="h-4 w-4" /></button>}</div>
        </div>
        {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
        {loading ? <p className="text-sm text-muted-foreground">…</p>
          : msgs.length === 0 ? <p className="text-sm text-muted-foreground">{es ? "Sin correos." : "No mail."}</p>
          : <div className="overflow-hidden rounded-lg border border-border">{msgs.map((m) => <InboxRowItem key={m.uid} m={m} selected={sel.has(m.uid)} onSelect={() => toggleSel(m.uid)} onOpen={() => void openMsg(m)} onAct={(a) => void doAct(m.uid, a)} />)}</div>}
        {total > 15 && <div className="flex items-center justify-center gap-3 pt-1 text-sm">
          <button type="button" aria-label={es ? "Anterior" : "Previous"} disabled={page === 0} onClick={() => goPage(page - 1)} className="rounded-lg bg-secondary px-3 py-1 font-bold disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
          <span className="text-muted-foreground">{es ? "Página" : "Page"} {page + 1} / {Math.ceil(total / 15)}</span>
          <button type="button" aria-label={es ? "Siguiente" : "Next"} disabled={(page + 1) * 15 >= total} onClick={() => goPage(page + 1)} className="rounded-lg bg-secondary px-3 py-1 font-bold disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
        </div>}
        </>)}
      </div>
      {open && <InboxModal m={open} mailboxId={mailboxId} body={text} html={html} attachments={atts} fetchAtt={fetchAtt} loading={bload} folders={flds} folder={folder} onClose={() => setOpen(null)} onAct={(a) => void doAct(open.uid, a)} onMove={(t) => { setMsgs((xs) => xs.filter((x) => x.uid !== open.uid)); void move(mailboxId, open.uid, t, folder).then((e) => { if (e) { setErr(e); void load(); } else refreshFolders(); }); }} onSend={onReply} onForward={onSend} />}
      {composing && <ComposeModal to0={composeTo} mailboxId={mailboxId} onClose={() => setComposing(false)} onSend={onSend} onSaveDraft={(to, cc, bcc, subject, html, a) => saveDraft(mailboxId, to, subject, html.replace(/<[^>]+>/g, " "), html, a, cc, bcc)} />}
      {editDraft && <DraftComposeModal mailboxId={mailboxId} draft={editDraft} folder={folder} loadBody={body} loadAtt={attachment} onSend={onSend} onSaveDraft={(to, cc, bcc, subject, html, a) => saveDraft(mailboxId, to, subject, html.replace(/<[^>]+>/g, " "), html, a, cc, bcc)} onDeleteOld={() => void doAct(editDraft.uid, "delete").then(() => load())} onClose={() => setEditDraft(null)} />}
      {contacts && <MailContacts onPick={(email) => { setView("mail"); setComposeTo(email); setComposing(true); }} onClose={() => setContacts(false)} />}
    </div>
  );
}
