import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { getAutonomous, setAutonomous } from "@shared/support/support-autonomous";

// Switch GLOBAL "Modo autónomo (Sophia)" — solo super-admin (consola /centro-ayuda, arriba a la derecha).
// ON = Sophia atiende a todos los tenants · OFF = atienden los humanos (flujo de tickets).
export function SophiaModeSwitch() {
  const { t } = useI18n();
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => { void getAutonomous().then(setOn); }, []);
  const toggle = async () => {
    const next = !on; setOn(next);
    if (!(await setAutonomous(next))) setOn(!next); // revertir si el guardado falla
  };
  if (on === null) return null;
  return (
    <div className="flex items-center gap-2">
      <div className="text-right">
        <p className="text-xs font-semibold text-foreground">{t("sophiaModeLabel")}</p>
        <p className="text-[11px] text-muted-foreground">{t(on ? "sophiaModeOnHint" : "sophiaModeOffHint")}</p>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={t("sophiaModeLabel")} onClick={() => void toggle()}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-green-500" : "bg-secondary"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}
