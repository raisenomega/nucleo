import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { supabase } from "@shared/lib/supabase";
import { CenteredModal } from "@shared/components/CenteredModal";

type Mode = "off" | "conservative" | "aggressive";
const MODES: Mode[] = ["off", "conservative", "aggressive"];

// Modal de consentimiento sellado + selector de modo. Escribe vía set_forensic_mode (RPC definer gateado).
export function ForenseConsentModal({ current, onClose, onSaved }: {
  current: Mode; onClose: () => void; onSaved: (m: Mode) => void;
}) {
  const { t } = useI18n();
  const toast = useToast();
  const [mode, setMode] = useState<Mode>(current);
  const [acc, setAcc] = useState([false, false, false]);
  const [saving, setSaving] = useState(false);
  const consents = [t("forenseConsent1"), t("forenseConsent2"), t("forenseConsent3")];
  const label: Record<Mode, string> = { off: t("forenseMode_off"), conservative: t("forenseMode_conservative"), aggressive: t("forenseMode_aggressive") };
  const ready = mode === "off" || acc.every(Boolean);
  async function save() {
    if (!ready || saving) return;
    setSaving(true);
    const { error } = await supabase.rpc("set_forensic_mode", { p_mode: mode, p_acceptance: { consents: acc, at: new Date().toISOString() } });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(t("saved"));
    onSaved(mode);
  }
  return (
    <CenteredModal title={t("forenseModeTitle")} icon={<ShieldCheck className="h-4 w-4 text-primary" />} onClose={onClose} closeLabel={t("forenseClose")}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)}
              className={`rounded-xl border px-3 py-1.5 text-sm font-bold ${mode === m ? "border-primary bg-primary text-primary-foreground" : "border-border bg-transparent text-foreground"}`}>
              {label[m]}
            </button>
          ))}
        </div>
        {mode !== "off" && (
          <ul className="space-y-2">
            {consents.map((c, i) => (
              <li key={i}>
                <label className="flex items-start gap-2 text-sm text-foreground">
                  <input type="checkbox" checked={acc[i]} onChange={(e) => setAcc((a) => a.map((v, j) => (j === i ? e.target.checked : v)))} className="mt-1" />
                  {c}
                </label>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">{t("fiscalDisclaimer")}</p>
        <button type="button" onClick={() => void save()} disabled={!ready || saving}
          className="inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50">
          {t("forenseModeSave")}
        </button>
      </div>
    </CenteredModal>
  );
}
