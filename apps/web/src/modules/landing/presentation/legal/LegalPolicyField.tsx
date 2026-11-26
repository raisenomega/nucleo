import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { legalTemplate } from "@landing/presentation/legal/legal-templates";
import type { LegalKey } from "@landing/domain/legal.types";

interface Props { policyKey: LegalKey; label: string; es: string; en: string; active: boolean; onEs: (v: string) => void; onEn: (v: string) => void; onActive: (v: boolean) => void; }

// Editor de UNA política (ES/EN markdown) + toggle "visible en footer" + plantilla genérica de arranque.
export function LegalPolicyField({ policyKey, label, es, en, active, onEs, onEn, onActive }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ta = "w-full rounded-lg border border-border bg-background p-2 font-mono text-xs";
  const tpl = "rounded-lg border border-border px-2 py-1 text-xs font-bold text-foreground";
  return (
    <div className="rounded-lg border border-border">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between p-3 text-left font-bold">
        {label}<span className="text-muted-foreground">{!active ? "🚫 " : ""}{es.trim() || en.trim() ? "●" : "○"} {open ? "–" : "+"}</span>
      </button>
      {open && (
        <div className="space-y-2 border-t border-border p-3">
          <label className="flex items-center gap-2 text-xs font-bold text-foreground">
            <input type="checkbox" checked={active} onChange={(e) => onActive(e.target.checked)} />{t("legalActive")}
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{t("legalLoadTemplate")}:</span>
            <button type="button" className={tpl} onClick={() => onEs(legalTemplate(policyKey, "es"))}>ES</button>
            <button type="button" className={tpl} onClick={() => onEn(legalTemplate(policyKey, "en"))}>EN</button>
          </div>
          <label className="block text-xs font-bold text-foreground">{t("legalEs")}</label>
          <textarea value={es} onChange={(e) => onEs(e.target.value)} rows={10} className={ta} />
          <label className="block text-xs font-bold text-foreground">{t("legalEn")}</label>
          <textarea value={en} onChange={(e) => onEn(e.target.value)} rows={10} className={ta} />
          <p className="text-xs text-muted-foreground">{t("legalHint")}</p>
        </div>
      )}
    </div>
  );
}
