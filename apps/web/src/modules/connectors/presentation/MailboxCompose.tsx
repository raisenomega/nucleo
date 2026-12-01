import { useState } from "react";
import { Send, X } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Redactar / responder. El padre liga el mailbox en onSend. Devuelve "" si envió, o el mensaje de error.
export function MailboxCompose({ onSend, onClose, to0 = "", subject0 = "" }: {
  onSend: (to: string, subject: string, text: string) => Promise<string>;
  onClose: () => void; to0?: string; subject0?: string;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const [to, setTo] = useState(to0); const [subject, setSubject] = useState(subject0); const [text, setText] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [ok, setOk] = useState(false);
  const go = async () => {
    if (!to.trim() || !text.trim()) return; setBusy(true); setErr("");
    const e = await onSend(to.trim(), subject.trim(), text.trim()); setBusy(false);
    if (e) setErr(e); else { setOk(true); setTimeout(onClose, 900); }
  };
  return (
    <div className="space-y-2 rounded-lg border border-primary/40 bg-card p-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-foreground">{es ? "Redactar" : "Compose"}</p>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded p-1 text-muted-foreground hover:bg-secondary"><X className="h-4 w-4" /></button>
      </div>
      <input value={to} onChange={(e) => setTo(e.target.value)} placeholder={es ? "Para" : "To"} className="w-full rounded-lg border border-border bg-background p-2 text-sm" />
      <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={es ? "Asunto" : "Subject"} className="w-full rounded-lg border border-border bg-background p-2 text-sm" />
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder={es ? "Mensaje…" : "Message…"} className="w-full rounded-lg border border-border bg-background p-2 text-sm" />
      {err && <p role="alert" className="text-xs text-destructive">{err}</p>}
      {ok && <p className="text-xs text-green-600">{es ? "Enviado ✓" : "Sent ✓"}</p>}
      <button type="button" disabled={busy} onClick={() => void go()} className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" />{busy ? "…" : (es ? "Enviar" : "Send")}</button>
    </div>
  );
}
