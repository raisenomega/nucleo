import { useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { useWebAgentKnowledge } from "@web-agent/application/useWebAgentKnowledge.hook";
import { supabaseWebAgentKnowledgeRepository } from "@web-agent/infrastructure/supabase-web-agent-knowledge.repository";

export function AgentInstructionsSection() {
  const { t } = useI18n();
  const m = useWebAgentKnowledge(supabaseWebAgentKnowledgeRepository, "instruction");
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const open = (id: string | null, tl = "", ct = "") => {
    setEditing(id ?? "new");
    setTitle(tl);
    setContent(ct);
  };
  const close = () => { setEditing(null); setTitle(""); setContent(""); };
  const submit = async () => {
    const body = content.trim();
    if (!body) return;
    const input = { title: title.trim() || null, content: body };
    const ok = editing === "new" ? await m.create(input) : await m.update(editing ?? "", input);
    if (ok) close();
  };
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground">{t("supAgentInstructions")}</h3>
        {editing === null && (
          <button type="button" onClick={() => open(null)} className="flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" /> {t("supAgentInstrAdd")}
          </button>
        )}
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{t("supAgentInstrHint")}</p>
      {editing !== null && (
        <CenteredModal title={t(editing === "new" ? "supAgentInstrAdd" : "supAgentInstrEdit")} onClose={close} closeLabel={t("cancelBtn")}>
          <div className="space-y-3">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("supAgentInstrTitle")} className="w-full rounded border border-border bg-card p-2 text-sm" />
            <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder={t("supAgentInstrContent")} rows={4} className="w-full rounded border border-border bg-card p-2 text-sm" />
            <div className="flex gap-2">
              <button type="button" disabled={!content.trim()} onClick={() => void submit()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{t("saveBtn")}</button>
              <button type="button" onClick={close} className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold">{t("cancelBtn")}</button>
            </div>
          </div>
        </CenteredModal>
      )}
      {m.error && <p className="mb-2 text-xs text-destructive">{m.error}</p>}
      {m.items.length === 0 && editing === null && <p className="text-xs text-muted-foreground">{t("supAgentInstrEmpty")}</p>}
      <ul className="space-y-2">
        {m.items.map((it) => (
          <li key={it.id} className={`rounded-lg border border-border p-3 ${it.active ? "" : "opacity-50"}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {it.title && <p className="text-sm font-semibold text-foreground">{it.title}</p>}
                <p className="whitespace-pre-wrap text-sm text-muted-foreground">{it.content}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button type="button" onClick={() => void m.toggle(it.id, !it.active)} aria-label={t("supAgentInstrActive")} className="rounded p-1 hover:text-foreground"><Check className={`h-4 w-4 ${it.active ? "text-primary" : "text-muted-foreground"}`} /></button>
                <button type="button" onClick={() => open(it.id, it.title ?? "", it.content ?? "")} aria-label={t("supAgentInstrEdit")} className="rounded p-1 text-muted-foreground hover:text-foreground"><Pencil className="h-4 w-4" /></button>
                <button type="button" onClick={() => void m.remove(it.id)} aria-label={t("supAgentInstrDelete")} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
