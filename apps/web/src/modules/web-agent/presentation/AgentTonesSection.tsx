import { useEffect, useRef, useState } from "react";
import { GraduationCap, Plus } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { DEFAULT_TONES } from "@web-agent/domain/default-tones";
import type { ToneItem } from "@web-agent/domain/web-agent-tone.types";
import { useWebAgentTones } from "@web-agent/application/useWebAgentTones.hook";
import { supabaseWebAgentTonesRepository } from "@web-agent/infrastructure/supabase-web-agent-tones.repository";
import { PracticePanel } from "@web-agent/presentation/PracticePanel";

// Pantalla ÚNICA de Entrenamiento (T.3.2): sin doble navegación — al entrar ya está la práctica + los tonos.
export function AgentTonesSection() {
  const { t } = useI18n();
  const m = useWebAgentTones(supabaseWebAgentTonesRepository);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState(""); const [when, setWhen] = useState(""); const [adn, setAdn] = useState("");
  const seeded = useRef(false);
  useEffect(() => {
    if (!m.loaded || seeded.current) return;
    seeded.current = true;
    const have = new Set(m.items.map((i) => i.name));
    const missing = DEFAULT_TONES.filter((d) => !have.has(d.name));
    if (missing.length) void Promise.all(missing.map((d) => m.create({ name: d.name, whenToUse: d.whenToUse, adn: null }))).then(() => m.reload());
  }, [m]);
  const open = (it?: ToneItem) => { setEditing(it?.id ?? "new"); setName(it?.name ?? ""); setWhen(it?.whenToUse ?? ""); setAdn(it?.adn ?? ""); };
  const close = () => { setEditing(null); setName(""); setWhen(""); setAdn(""); };
  const submit = async () => {
    if (!name.trim()) return;
    const input = { name: name.trim(), whenToUse: when.trim() || null, adn: adn.trim() || null };
    const ok = editing === "new" ? await m.create(input) : await m.update(editing ?? "", input);
    if (ok) close();
  };
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" /><h3 className="text-sm font-bold text-foreground">{t("supAgentTones")}</h3></span>
        <button type="button" onClick={() => open()} className="flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-bold"><Plus className="h-3.5 w-3.5" /> {t("supAgentToneAdd")}</button>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{t("supAgentPracticeHint")}</p>
      {m.error && <p className="mb-2 text-xs text-destructive">{m.error}</p>}
      <PracticePanel tones={m.items} initialToneId={null} onDistilledTone={m.reload} onAddTone={() => open()} onEditTone={open} onDeleteTone={m.remove} />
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
    </div>
  );
}
