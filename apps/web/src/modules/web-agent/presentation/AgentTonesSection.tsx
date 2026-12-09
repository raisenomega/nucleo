import { useState } from "react";
import { Check, GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { useWebAgentTones } from "@web-agent/application/useWebAgentTones.hook";
import { supabaseWebAgentTonesRepository } from "@web-agent/infrastructure/supabase-web-agent-tones.repository";
import { AgentTonePractice } from "@web-agent/presentation/AgentTonePractice";

const PRESETS = ["Consultivo-cálido", "Directo-eficiente", "Premium-formal", "Caribeño-cercano", "Educador-didáctico"];

export function AgentTonesSection() {
  const { t } = useI18n();
  const m = useWebAgentTones(supabaseWebAgentTonesRepository);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [when, setWhen] = useState("");
  const [adn, setAdn] = useState("");
  const [practice, setPractice] = useState<{ toneId: string | null } | null>(null);
  const open = (id: string | null, n = "", w = "", a = "") => { setEditing(id ?? "new"); setName(n); setWhen(w); setAdn(a); };
  const close = () => { setEditing(null); setName(""); setWhen(""); setAdn(""); };
  const submit = async () => {
    if (!name.trim()) return;
    const input = { name: name.trim(), whenToUse: when.trim() || null, adn: adn.trim() || null };
    const ok = editing === "new" ? await m.create(input) : await m.update(editing ?? "", input);
    if (ok) close();
  };
  if (practice !== null)
    return <AgentTonePractice tones={m.items} initialToneId={practice.toneId} onBack={() => setPractice(null)} onSaved={m.reload} />;
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground">{t("supAgentTones")}</h3>
        {editing === null && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPractice({ toneId: null })} className="flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-bold"><GraduationCap className="h-3.5 w-3.5" /> {t("supAgentPractice")}</button>
            <button type="button" onClick={() => open(null)} className="flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-bold"><Plus className="h-3.5 w-3.5" /> {t("supAgentToneAdd")}</button>
          </div>
        )}
      </div>
      <p className="mb-2 text-xs text-muted-foreground">{t("supAgentToneHint")}</p>
      {editing === null && <div className="mb-3 flex flex-wrap gap-1.5">{PRESETS.map((p) => (<button key={p} type="button" onClick={() => open(null, p)} className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground">{p}</button>))}</div>}
      {editing !== null && (
        <CenteredModal title={t(editing === "new" ? "supAgentToneAdd" : "supAgentInstrEdit")} onClose={close} closeLabel={t("cancelBtn")}>
          <div className="space-y-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("supAgentToneName")} className="w-full rounded border border-border bg-card p-2 text-sm" />
            <input value={when} onChange={(e) => setWhen(e.target.value)} placeholder={t("supAgentToneWhen")} className="w-full rounded border border-border bg-card p-2 text-sm" />
            <textarea value={adn} onChange={(e) => setAdn(e.target.value)} placeholder={t("supAgentToneAdn")} rows={5} className="w-full rounded border border-border bg-card p-2 text-sm" />
            <div className="flex gap-2">
              <button type="button" disabled={!name.trim()} onClick={() => void submit()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{t("saveBtn")}</button>
              <button type="button" onClick={close} className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold">{t("cancelBtn")}</button>
            </div>
          </div>
        </CenteredModal>
      )}
      {m.error && <p className="mb-2 text-xs text-destructive">{m.error}</p>}
      {m.items.length === 0 && editing === null && <p className="text-xs text-muted-foreground">{t("supAgentToneEmpty")}</p>}
      <ul className="space-y-2">
        {m.items.map((it) => (
          <li key={it.id} className={`flex items-start gap-2 rounded-lg border border-border p-2 ${it.active ? "" : "opacity-50"}`}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-foreground">{it.name}</p>
              {it.whenToUse && <p className="truncate text-xs text-muted-foreground">{it.whenToUse}</p>}
              {it.adn && <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{it.adn}</p>}
            </div>
            <button type="button" onClick={() => setPractice({ toneId: it.id })} aria-label={t("supAgentPractice")} className="rounded p-1 text-muted-foreground hover:text-foreground"><GraduationCap className="h-4 w-4" /></button>
            <button type="button" onClick={() => void m.toggle(it.id, !it.active)} aria-label={t("supAgentInstrActive")} className="rounded p-1 hover:text-foreground"><Check className={`h-4 w-4 ${it.active ? "text-primary" : "text-muted-foreground"}`} /></button>
            <button type="button" onClick={() => open(it.id, it.name, it.whenToUse ?? "", it.adn ?? "")} aria-label={t("supAgentInstrEdit")} className="rounded p-1 text-muted-foreground hover:text-foreground"><Pencil className="h-4 w-4" /></button>
            <button type="button" onClick={() => void m.remove(it.id)} aria-label={t("supAgentInstrDelete")} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
