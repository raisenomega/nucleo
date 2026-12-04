import { useEffect, useRef, useState } from "react";
import { X, Check, ChevronDown, ChevronUp } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { MailboxReplyBar } from "@connectors/presentation/MailboxReplyBar";
import { EmailRecipientInput } from "@connectors/presentation/EmailRecipientInput";
import { NucleoDocPicker } from "@connectors/presentation/NucleoDocPicker";
import { StoredFilePicker } from "@connectors/presentation/StoredFilePicker";
import { processDeviceFiles } from "@connectors/presentation/device-upload";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";

// Redacción estilo Gmail: Para/Cc/Cco, asunto, cuerpo editable con formato (estado activo), adjuntos, colapsar original.
export function MailboxReply({ to0, subject0, original, cc0 = "", bcc0 = "", html0 = "", atts0 = [], onSend, onSaveDraft, onClose }: {
  to0: string; subject0: string; original?: string; cc0?: string; bcc0?: string; html0?: string; atts0?: Attach[];
  onSend: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onSaveDraft?: (to: string, cc: string, bcc: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onClose: () => void;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [to, setTo] = useState(to0); const [cc, setCc] = useState(cc0); const [bcc, setBcc] = useState(bcc0); const [showCc, setShowCc] = useState(!!(cc0 || bcc0));
  const [subject, setSubject] = useState(subject0.replace(/^(re:\s*)+/i, "Re: "));
  const [atts, setAtts] = useState<Attach[]>(atts0); const [showOrig, setShowOrig] = useState(false); const [pickNucleo, setPickNucleo] = useState(false); const [pickBackup, setPickBackup] = useState(false);
  const [active, setActive] = useState({ b: false, i: false, u: false });
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [ok, setOk] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null); const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (bodyRef.current && html0) bodyRef.current.innerHTML = html0; }, [html0]); // R5b: precarga del cuerpo del borrador
  const sync = () => setActive({ b: document.queryCommandState("bold"), i: document.queryCommandState("italic"), u: document.queryCommandState("underline") });
  const fmt = (c: string, v?: string) => { document.execCommand(c, false, v); bodyRef.current?.focus(); sync(); };
  // Upload por "Dispositivo": sanitización cero-tolerancia (B1) + reporte a Guardian (B2) en el helper.
  const onFiles = async (fl: FileList | null) => {
    const { added, error } = await processDeviceFiles(fl, atts.length, es);
    if (added.length) setAtts((a) => [...a, ...added]);
    if (error) setErr(error);
  };
  const go = async () => {
    const html = bodyRef.current?.innerHTML ?? ""; if (!to.trim() || (!html.replace(/<[^>]*>/g, "").trim() && atts.length === 0)) return;
    setBusy(true); setErr("");
    const full = original ? `${html}<br><br><blockquote style="border-left:2px solid silver;padding-left:8px;color:gray">${original}</blockquote>` : html;
    const e = await onSend(to.trim(), cc.trim(), bcc.trim(), subject.trim(), full, atts); setBusy(false);
    if (e) setErr(e); else { setOk(true); setTimeout(onClose, 800); }
  };
  const saveDraft = async () => {
    if (!onSaveDraft) return; setBusy(true); setErr("");
    const e = await onSaveDraft(to.trim(), cc.trim(), bcc.trim(), subject.trim(), bodyRef.current?.innerHTML ?? "", atts); setBusy(false);
    if (e) setErr(e); else { setOk(true); setTimeout(onClose, 800); }
  };
  const inp = "w-full border-b border-border bg-transparent py-2 text-sm text-foreground outline-none";
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border p-3">
        <div className="flex items-center gap-2">
          <p className="font-bold text-foreground">{es ? "Nuevo mensaje" : "New message"}</p>
          {original && <button type="button" onClick={() => setShowOrig((v) => !v)} title={es ? "Mensaje original" : "Original"} className="rounded p-1 text-muted-foreground hover:bg-secondary">{showOrig ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</button>}
        </div>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
      </div>
      <div className="border-b border-border px-3">
        <div className="flex items-center gap-2">
          <EmailRecipientInput value={to} onChange={setTo} placeholder={es ? "Para" : "To"} className={inp} />
          <button type="button" onClick={() => setShowCc((v) => !v)} className="shrink-0 text-xs font-bold text-muted-foreground hover:text-foreground">Cc/Cco</button>
        </div>
        {showCc && <><input value={cc} onChange={(e) => setCc(e.target.value)} placeholder="Cc" className={inp} /><input value={bcc} onChange={(e) => setBcc(e.target.value)} placeholder={es ? "Cco (oculto)" : "Bcc"} className={inp} /></>}
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={es ? "Asunto" : "Subject"} className="w-full bg-transparent py-2 text-sm text-foreground outline-none" />
      </div>
      {showOrig && original && <div className="max-h-40 overflow-y-auto border-b border-border bg-secondary/50 p-3 text-xs text-muted-foreground"><div className="whitespace-pre-wrap break-words">{original.replace(/<[^>]+>/g, " ")}</div></div>}
      <div ref={bodyRef} contentEditable suppressContentEditableWarning onKeyUp={sync} onMouseUp={sync} data-ph={es ? "Escribí tu mensaje…" : "Write your message…"} className="min-h-0 flex-1 overflow-y-auto p-4 text-sm leading-relaxed text-foreground outline-none empty:before:text-muted-foreground empty:before:content-[attr(data-ph)]" />
      {atts.length > 0 && <div className="flex flex-wrap gap-2 px-3 pb-2">{atts.map((a, i) => <span key={i} className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-1 text-xs text-foreground">{a.filename}<button type="button" aria-label={es ? "Quitar adjunto" : "Remove attachment"} onClick={() => setAtts((x) => x.filter((_, j) => j !== i))} className="text-muted-foreground"><X className="h-3 w-3" /></button></span>)}</div>}
      {err && <p role="alert" className="px-3 pb-1 text-xs text-destructive">{err}</p>}
      {ok && <p className="flex items-center gap-1 px-3 pb-1 text-xs text-green-600"><Check className="h-3.5 w-3.5" />{es ? "Enviado" : "Sent"}</p>}
      <MailboxReplyBar busy={busy} es={es} active={active} onFmt={fmt} onSize={(v) => fmt("fontSize", v)} onSend={() => void go()} onSaveDraft={onSaveDraft ? () => void saveDraft() : undefined} onDevice={() => fileRef.current?.click()} onNucleo={() => setPickNucleo(true)} onBackup={() => setPickBackup(true)} />
      <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => { void onFiles(e.target.files); e.target.value = ""; }} />
      {pickNucleo && <NucleoDocPicker onPick={(a) => { setAtts((x) => [...x, a]); setPickNucleo(false); }} onClose={() => setPickNucleo(false)} />}
      {pickBackup && <StoredFilePicker onPick={(a) => { setAtts((x) => [...x, a]); setPickBackup(false); }} onLink={(h) => { bodyRef.current?.insertAdjacentHTML("beforeend", h); setPickBackup(false); }} onClose={() => setPickBackup(false)} />}
    </div>
  );
}
