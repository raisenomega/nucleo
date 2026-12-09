import { useRef, useState } from "react";
import { Check, ExternalLink, FileText, Trash2, Upload } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useWebAgentDocs } from "@web-agent/application/useWebAgentDocs.hook";
import { supabaseWebAgentDocsRepository } from "@web-agent/infrastructure/supabase-web-agent-docs.repository";

const MAX_BYTES = 10 * 1024 * 1024;
const fmt = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;

export function AgentDocsSection({ tenantId }: { tenantId: string }) {
  const { t } = useI18n();
  const m = useWebAgentDocs(supabaseWebAgentDocsRepository, tenantId);
  const ref = useRef<HTMLInputElement>(null);
  const [tooBig, setTooBig] = useState(false);
  const onPick = async (f: File | null) => {
    setTooBig(false);
    if (!f) return;
    if (f.size > MAX_BYTES) return setTooBig(true);
    await m.create(f);
    if (ref.current) ref.current.value = "";
  };
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground">{t("supAgentDocs")}</h3>
        <button type="button" onClick={() => ref.current?.click()} disabled={m.busy} className="flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-bold disabled:opacity-50">
          <Upload className="h-3.5 w-3.5" /> {t("supAgentDocAdd")}
        </button>
        <input ref={ref} type="file" accept=".pdf,.txt,application/pdf,text/plain" className="hidden" onChange={(e) => void onPick(e.target.files?.[0] ?? null)} />
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{t("supAgentDocHint")}</p>
      {tooBig && <p className="mb-2 text-xs text-destructive">{t("uploadTooLarge", { mb: 10 })}</p>}
      {m.error && <p className="mb-2 text-xs text-destructive">{m.error}</p>}
      {m.items.length === 0 && <p className="text-xs text-muted-foreground">{t("supAgentDocEmpty")}</p>}
      <ul className="space-y-2">
        {m.items.map((d) => (
          <li key={d.id} className={`flex items-center gap-2 rounded-lg border border-border p-2 ${d.active ? "" : "opacity-50"}`}>
            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-foreground">{d.title}</p>
              <p className="text-xs text-muted-foreground">{fmt(d.sizeBytes)} · {d.hasText ? t("supAgentDocRead") : t("supAgentDocUnread")}</p>
            </div>
            {d.signedUrl && <a href={d.signedUrl} target="_blank" rel="noopener noreferrer" aria-label={t("supAgentDocOpen")} className="rounded p-1 text-muted-foreground hover:text-foreground"><ExternalLink className="h-4 w-4" /></a>}
            <button type="button" onClick={() => void m.toggle(d.id, !d.active)} aria-label={t("supAgentInstrActive")} className="rounded p-1 hover:text-foreground"><Check className={`h-4 w-4 ${d.active ? "text-primary" : "text-muted-foreground"}`} /></button>
            <button type="button" onClick={() => void m.remove(d.id, d.filePath)} aria-label={t("supAgentInstrDelete")} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
