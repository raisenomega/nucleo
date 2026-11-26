import { useState } from "react";
import { useI18n } from "@shared/i18n";
import type { LegalPageInput } from "@landing/domain/legal-page.types";

interface Props { initial?: LegalPageInput; busy: boolean; onSave: (p: LegalPageInput) => void; onDelete?: () => void; onCancel?: () => void; }

// Edita UN término adicional (título + contenido ES/EN). Mismo comportamiento de edición que las 4 fijas.
export function CustomLegalTermEditor({ initial, busy, onSave, onDelete, onCancel }: Props) {
  const { t } = useI18n();
  const [p, setP] = useState<LegalPageInput>(initial ?? { titleEs: "", titleEn: "", contentEs: "", contentEn: "", active: true });
  const set = (x: Partial<LegalPageInput>) => setP((v) => ({ ...v, ...x }));
  const inp = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const ta = "w-full rounded-lg border border-border bg-background p-2 font-mono text-xs";
  const canSave = p.titleEs.trim().length > 1;
  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      <div className="grid gap-2 md:grid-cols-2">
        <input className={inp} placeholder={t("legalTitleEs")} value={p.titleEs} onChange={(e) => set({ titleEs: e.target.value })} />
        <input className={inp} placeholder={t("legalTitleEn")} value={p.titleEn} onChange={(e) => set({ titleEn: e.target.value })} />
      </div>
      <textarea className={ta} rows={7} placeholder={t("legalEs")} value={p.contentEs} onChange={(e) => set({ contentEs: e.target.value })} />
      <textarea className={ta} rows={7} placeholder={t("legalEn")} value={p.contentEn} onChange={(e) => set({ contentEn: e.target.value })} />
      <div className="flex flex-wrap items-center gap-2">
        <label className="mr-2 flex items-center gap-1 text-xs font-bold text-foreground"><input type="checkbox" checked={p.active} onChange={(e) => set({ active: e.target.checked })} />{t("legalActive")}</label>
        <button type="button" disabled={busy || !canSave} onClick={() => onSave(p)} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground disabled:opacity-50">{t("save")}</button>
        {onCancel && <button type="button" onClick={onCancel} className="rounded-lg border border-border px-3 py-1.5 text-sm font-bold text-foreground">{t("legalCancel")}</button>}
        {onDelete && <button type="button" onClick={onDelete} className="ml-auto rounded-lg border border-border px-3 py-1.5 text-sm font-bold text-destructive">{t("legalDelete")}</button>}
      </div>
    </div>
  );
}
