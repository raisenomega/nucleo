import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { ForenseObsMonthRow, type ObsMonth } from "@forense/presentation/ForenseObsMonthRow";

// Chip Observaciones del Equipo (FF-6c.4b): bitácora conversacional — filas por mes (patrón Paquetes) que
// despliegan las observaciones tipadas del equipo. Lee la tabla optimizer_observations vía RPC gateada.
export function ForenseObservations() {
  const { t } = useI18n();
  const [months, setMonths] = useState<ObsMonth[]>([]);
  useEffect(() => {
    let alive = true;
    void supabase.rpc("get_optimizer_observations").then(({ data }) => {
      if (alive && Array.isArray(data)) setMonths(data as unknown as ObsMonth[]);
    });
    return () => {
      alive = false;
    };
  }, []);
  return (
    <div className="space-y-4">
      <div>
        <div className="text-sm font-bold text-foreground">{t("forenseTabObservaciones")}</div>
        <p className="text-sm text-muted-foreground">{t("forenseObsHint")}</p>
      </div>
      {months.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("forenseObsEmpty")}</p>
      ) : (
        <div className="space-y-2">
          {months.map((m) => (
            <ForenseObsMonthRow key={m.month} m={m} />
          ))}
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t("forensePkgDisclaimer")}</p>
    </div>
  );
}
