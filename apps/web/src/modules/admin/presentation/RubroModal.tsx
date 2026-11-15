import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { supabase } from "@shared/lib/supabase";

// Modal "Nuevo rubro": crea una actividad propia del tenant cuando los predefinidos no aplican.
export function RubroModal({ onDone, onClose }: { onDone: (label: string) => void; onClose: () => void }) {
  const { t } = useI18n();
  const toast = useToast();
  const [label, setLabel] = useState("");
  const [basis, setBasis] = useState("");
  const [saving, setSaving] = useState(false);
  async function create() {
    if (!label.trim()) { toast.error(t("pFullNameReq")); return; }
    setSaving(true);
    const { error } = await supabase.rpc("add_tenant_rubro", { p: { label: label.trim(), recommended_basis: basis } });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(t("saved")); onDone(label.trim());
  }
  const fld = "w-full rounded-lg border border-border bg-background p-2 text-sm";
  const lbl = "text-xs font-bold text-muted-foreground";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-sm space-y-3 rounded-lg border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-sm font-bold text-foreground">{t("newRubro")}</h3>
        <label className="block space-y-1"><span className={lbl}>{t("rubroNameLbl")}</span>
          <input autoFocus value={label} onChange={(e) => setLabel(e.target.value)} className={fld} /></label>
        <label className="block space-y-1"><span className={lbl}>{t("recommendedBasis")}</span>
          <select value={basis} onChange={(e) => setBasis(e.target.value)} className={fld}>
            <option value="">—</option><option value="cash">{t("basisCash")}</option><option value="accrual">{t("basisAccrual")}</option></select></label>
        <div className="flex gap-2 pt-1">
          <button type="button" disabled={saving} onClick={() => void create()} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50">{t("newRubro")}</button>
          <button type="button" onClick={onClose} className="rounded-lg bg-muted px-3 py-1.5 text-xs font-bold text-muted-foreground">{t("cancel")}</button>
        </div>
      </div>
    </div>
  );
}
