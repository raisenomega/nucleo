import { useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBrand } from "@shared/providers/brand-context";
import { SupportScreenshot } from "@shared/support/SupportScreenshot";
import { sanitizeSubject, sanitizeBody, hasThreat } from "@shared/support/support-sanitize";
import { reportSupportThreat } from "@shared/support/report-support-threat";
import { createSupportTicket } from "@shared/support/create-support-ticket";
import type { TranslationKey } from "@shared/i18n/translations.keys";

type Chip = { id: string; label: TranslationKey };
const CHIPS: Chip[] = [
  { id: "bug", label: "supportBug" },
  { id: "question", label: "supportQuestion" },
  { id: "idea", label: "supportIdea" },
];

// Vista "Escribir" del Soporte: chips (tipo), asunto (precargado) y descripción. Inputs saneados en el
// acto (B1: sin control/RTL/CRLF + tope) y markup activo reportado a Guardian (B2). Captura de pantalla
// en vez de paperclip. "Enviar" aún no persiste; el agente anfitrión se cablea en una fase aparte.
export function SupportWrite({ onSent }: { onSent?: () => void }) {
  const { t } = useI18n();
  const brand = useBrand();
  const defaultSubject = sanitizeSubject(brand.displayName || brand.legalName || "");
  const [kind, setKind] = useState("bug");
  const [subject, setSubject] = useState(defaultSubject);
  const [body, setBody] = useState("");
  const [shot, setShot] = useState("");
  const [sending, setSending] = useState(false);
  const onField = (raw: string, set: (v: string) => void, clean: (s: string) => string, field: string) => {
    if (hasThreat(raw)) void reportSupportThreat(field, raw);
    set(clean(raw));
  };
  const send = async () => {
    setSending(true);
    const r = await createSupportTicket(kind, subject, body, shot);
    setSending(false);
    if (!r.ok) return;
    setBody(""); setShot(""); setSubject(defaultSubject); setKind("bug");
    onSent?.();
  };
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        {CHIPS.map((c) => (
          <button key={c.id} type="button" onClick={() => setKind(c.id)}
            className={`rounded-xl border px-3 py-3 text-center text-sm font-semibold ${kind === c.id ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted-foreground hover:bg-secondary"}`}>
            {t(c.label)}
          </button>
        ))}
      </div>
      <div>
        <label className="text-xs font-semibold text-muted-foreground">{t("supportSubject")}</label>
        <input value={subject} onChange={(e) => onField(e.target.value, setSubject, sanitizeSubject, "subject")}
          placeholder={t("supportSubjectPh")} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <label className="text-xs font-semibold text-muted-foreground">{t("supportBody")}</label>
        <textarea value={body} onChange={(e) => onField(e.target.value, setBody, sanitizeBody, "body")}
          placeholder={t("supportBodyPh")} className="mt-1 min-h-28 flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none" />
      </div>
      <SupportScreenshot shot={shot} onShot={setShot} />
      <div className="flex items-center justify-end">
        <button type="button" onClick={() => void send()} disabled={sending || (!body.trim() && !shot)}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{t("supportSend")}</button>
      </div>
      <p className="text-xs text-muted-foreground">{t("supportFooter")}</p>
    </div>
  );
}
