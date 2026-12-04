import { useState } from "react";
import { Bug, HelpCircle, Lightbulb, Image as ImageIcon, Send } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n/translations.keys";

type Chip = { id: string; icon: typeof Bug; label: TranslationKey };
const CHIPS: Chip[] = [
  { id: "bug", icon: Bug, label: "supportBug" },
  { id: "question", icon: HelpCircle, label: "supportQuestion" },
  { id: "idea", icon: Lightbulb, label: "supportIdea" },
];

// Vista "Escribir" del Soporte: 4 chips (tipo), asunto opcional y descripción. ESTRUCTURA solo —
// "Enviar" aún no persiste; el agente anfitrión que le da vida se cablea en una fase aparte.
export function SupportWrite() {
  const { t } = useI18n();
  const [kind, setKind] = useState("bug");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        {CHIPS.map((c) => {
          const on = kind === c.id; const Icon = c.icon;
          return (
            <button key={c.id} type="button" onClick={() => setKind(c.id)}
              className={`flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-sm font-semibold ${on ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:bg-secondary"}`}>
              <Icon className="h-5 w-5" /> <span className="text-center">{t(c.label)}</span>
            </button>
          );
        })}
      </div>
      <div>
        <label className="text-xs font-semibold text-muted-foreground">{t("supportSubject")}</label>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={t("supportSubjectPh")}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <label className="text-xs font-semibold text-muted-foreground">{t("supportBody")}</label>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={t("supportBodyPh")}
          className="mt-1 min-h-28 flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none" />
      </div>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><ImageIcon className="h-4 w-4" />{t("supportImageHint")}</span>
        <button type="button" disabled={!body.trim()}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          <Send className="h-4 w-4" />{t("supportSend")}</button>
      </div>
      <p className="text-xs text-muted-foreground">{t("supportFooter")}</p>
    </div>
  );
}
