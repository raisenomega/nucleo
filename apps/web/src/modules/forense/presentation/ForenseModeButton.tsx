import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { ForenseConsentModal } from "./ForenseConsentModal";

type Mode = "off" | "conservative" | "aggressive";

// Control de modo forense en la MISMA fila de cabecera (add-on activo).
// Muestra el modo vivo (get_forensic_mode) y abre el modal de consentimiento centrado.
export function ForenseModeButton() {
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
    <>
      <span className="text-xs text-muted-foreground">{t("forenseModeCurrent")}: <span className="font-bold text-foreground">{label[mode]}</span></span>
      <button type="button" onClick={() => setOpen(true)}
        className="inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">
        {t("forenseModeConfigure")}
      </button>
      {open && <ForenseConsentModal current={mode} onClose={() => setOpen(false)} onSaved={(m) => { setMode(m); setOpen(false); }} />}
    </>
  );
}
