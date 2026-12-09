import { useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { useWebAgentKnowledge } from "@web-agent/application/useWebAgentKnowledge.hook";
import { supabaseWebAgentKnowledgeRepository } from "@web-agent/infrastructure/supabase-web-agent-knowledge.repository";

const isUrl = (s: string) => /^https?:\/\/.+/i.test(s.trim());

export function AgentLinksSection() {
  const { t } = useI18n();
  const m = useWebAgentKnowledge(supabaseWebAgentKnowledgeRepository, "link");
  const [editing, setEditing] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const open = (id: string | null, lb = "", u = "") => { setEditing(id ?? "new"); setLabel(lb); setUrl(u); };
  const close = () => { setEditing(null); setLabel(""); setUrl(""); };
  const submit = async () => {
    if (!isUrl(url)) return;
    const input = { title: label.trim() || null, content: url.trim() };
    const ok = editing === "new" ? await m.create(input) : await m.update(editing ?? "", input);
    if (ok) close();
  };
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground">{t("supAgentLinks")}</h3>
        {editing === null && (
          <button type="button" onClick={() => open(null)} className="flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-bold">
            <Plus className="h-3.5 w-3.5" /> {t("supAgentLinkAdd")}
          </button>
        )}
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{t("supAgentLinkHint")}</p>
      {editing !== null && (
        <CenteredModal title={t(editing === "new" ? "supAgentLinkAdd" : "supAgentInstrEdit")} onClose={close} closeLabel={t("cancelBtn")}>
          <div className="space-y-3">
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("supAgentLinkLabel")} className="w-full rounded border border-border bg-card p-2 text-sm" />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" className="w-full rounded border border-border bg-card p-2 text-sm" />
            {url.trim() && !isUrl(url) && <p className="text-xs text-destructive">{t("supAgentLinkInvalid")}</p>}
            <div className="flex gap-2">
              <button type="button" disabled={!isUrl(url)} onClick={() => void submit()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{t("saveBtn")}</button>
              <button type="button" onClick={close} className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold">{t("cancelBtn")}</button>
            </div>
          </div>
        </CenteredModal>
      )}
      {m.error && <p className="mb-2 text-xs text-destructive">{m.error}</p>}
      {m.items.length === 0 && editing === null && <p className="text-xs text-muted-foreground">{t("supAgentLinkEmpty")}</p>}
      <ul className="space-y-2">
        {m.items.map((it) => (
          <li key={it.id} className={`flex items-center gap-2 rounded-lg border border-border p-2 ${it.active ? "" : "opacity-50"}`}>
            <div className="min-w-0 flex-1">
              {it.title && <p className="truncate text-sm text-foreground">{it.title}</p>}
              <a href={it.content ?? "#"} target="_blank" rel="noopener noreferrer" className="block truncate text-xs text-primary hover:underline">{it.content}</a>
            </div>
            <button type="button" onClick={() => void m.toggle(it.id, !it.active)} aria-label={t("supAgentInstrActive")} className="rounded p-1 hover:text-foreground"><Check className={`h-4 w-4 ${it.active ? "text-primary" : "text-muted-foreground"}`} /></button>
            <button type="button" onClick={() => open(it.id, it.title ?? "", it.content ?? "")} aria-label={t("supAgentInstrEdit")} className="rounded p-1 text-muted-foreground hover:text-foreground"><Pencil className="h-4 w-4" /></button>
            <button type="button" onClick={() => void m.remove(it.id)} aria-label={t("supAgentInstrDelete")} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
