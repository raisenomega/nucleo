import { useEffect, useState } from "react";
import { Settings2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { ForenseConsentModal } from "./ForenseConsentModal";

type Mode = "off" | "conservative" | "aggressive";

// Card del modo forense (rama add-on activo). Lee el modo vivo (get_forensic_mode) y abre el consentimiento.
export function ForenseModeCard() {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("off");
  const [open, setOpen] = useState(false);
  const label: Record<Mode, string> = { off: t("forenseMode_off"), conservative: t("forenseMode_conservative"), aggressive: t("forenseMode_aggressive") };
  useEffect(() => {
    void (async () => {
      const { data } = await supabase.rpc("get_forensic_mode");
      const m = (data as { mode?: Mode } | null)?.mode;
      if (m) setMode(m);
    })();
  }, []);
  return (
    <div className="max-w-xl space-y-3 rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2 text-sm font-bold text-foreground">
        <Settings2 className="h-4 w-4 text-primary" /> {t("forenseModeTitle")}
      </div>
      <p className="text-sm text-muted-foreground">
        {t("forenseModeCurrent")}: <span className="font-bold text-foreground">{label[mode]}</span>
      </p>
      <button type="button" onClick={() => setOpen(true)}
        className="inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">
        {t("forenseModeConfigure")}
      </button>
      {open && <ForenseConsentModal current={mode} onClose={() => setOpen(false)} onSaved={(m) => { setMode(m); setOpen(false); }} />}
    </div>
  );
}
