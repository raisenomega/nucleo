import { useRef, useState } from "react";
import { Send, X, Bold, Italic, Underline, Paperclip, Type } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";

// Redacción estilo Gmail (M2): pantalla limpia Para/Asunto/cuerpo editable + barra abajo (Enviar + formato + adjuntar).
export function MailboxReply({ to0, subject0, onSend, onClose }: {
  to0: string; subject0: string;
  onSend: (to: string, subject: string, html: string, attachments: Attach[]) => Promise<string>;
  onClose: () => void;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [to, setTo] = useState(to0); const [subject, setSubject] = useState(subject0);
  const [atts, setAtts] = useState<Attach[]>([]);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [ok, setOk] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null); const fileRef = useRef<HTMLInputElement>(null);
  const fmt = (c: string, v?: string) => { document.execCommand(c, false, v); bodyRef.current?.focus(); };
  const onFiles = (fl: FileList | null) => { for (const f of Array.from(fl ?? [])) { const r = new FileReader(); r.onload = () => { const s = String(r.result); setAtts((a) => [...a, { filename: f.name, type: f.type || "application/octet-stream", b64: s.slice(s.indexOf(",") + 1) }]); }; r.readAsDataURL(f); } };
  const go = async () => {
    const html = bodyRef.current?.innerHTML ?? ""; if (!to.trim() || !html.replace(/<[^>]*>/g, "").trim()) return;
    setBusy(true); setErr(""); const e = await onSend(to.trim(), subject.trim(), html, atts); setBusy(false);
    if (e) setErr(e); else { setOk(true); setTimeout(onClose, 800); }
  };
  const tb = "rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground";
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border p-3">
        <p className="font-bold text-foreground">{es ? "Nuevo mensaje" : "New message"}</p>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-5 w-5" /></button>
      </div>
      <div className="border-b border-border px-3">
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder={es ? "Para" : "To"} className="w-full border-b border-border bg-transparent py-2 text-sm text-foreground outline-none" />
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={es ? "Asunto" : "Subject"} className="w-full bg-transparent py-2 text-sm text-foreground outline-none" />
      </div>
      <div ref={bodyRef} contentEditable suppressContentEditableWarning data-ph={es ? "Escribí tu mensaje…" : "Write your message…"} className="min-h-0 flex-1 overflow-y-auto p-4 text-sm leading-relaxed text-foreground outline-none empty:before:text-muted-foreground empty:before:content-[attr(data-ph)]" />
      {atts.length > 0 && <div className="flex flex-wrap gap-2 px-3 pb-2">{atts.map((a, i) => <span key={i} className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-1 text-xs text-foreground">{a.filename}<button type="button" onClick={() => setAtts((x) => x.filter((_, j) => j !== i))} className="text-muted-foreground">×</button></span>)}</div>}
      {err && <p role="alert" className="px-3 pb-1 text-xs text-destructive">{err}</p>}
      {ok && <p className="px-3 pb-1 text-xs text-green-600">{es ? "Enviado ✓" : "Sent ✓"}</p>}
      <div className="flex items-center gap-1 border-t border-border p-3">
        <button type="button" disabled={busy} onClick={() => void go()} className="mr-2 inline-flex items-center gap-1 rounded-lg bg-primary px-5 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" />{busy ? "…" : (es ? "Enviar" : "Send")}</button>
        <button type="button" title="Bold" onClick={() => fmt("bold")} className={tb}><Bold className="h-4 w-4" /></button>
        <button type="button" title="Italic" onClick={() => fmt("italic")} className={tb}><Italic className="h-4 w-4" /></button>
        <button type="button" title="Underline" onClick={() => fmt("underline")} className={tb}><Underline className="h-4 w-4" /></button>
        <button type="button" title={es ? "Tamaño" : "Size"} onClick={() => fmt("fontSize", "5")} className={tb}><Type className="h-4 w-4" /></button>
        <button type="button" title={es ? "Adjuntar" : "Attach"} onClick={() => fileRef.current?.click()} className={tb}><Paperclip className="h-4 w-4" /></button>
        <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
      </div>
    </div>
  );
}
