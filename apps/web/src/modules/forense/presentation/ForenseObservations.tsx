import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { ForenseObservationRow, type ObsEntry } from "@forense/presentation/ForenseObservationRow";

// Chip Observaciones del Equipo (FF-6c.4): feed transversal DERIVADO de optimizer_runs (no toca el motor
// sellado). Mismo candado que el paquete via get_optimizer_observations; ZRamos lo ve completo por la subsidia.
export function ForenseObservations() {
  const { t } = useI18n();
  const [obs, setObs] = useState<ObsEntry[]>([]);
  useEffect(() => {
    let alive = true;
    void supabase.rpc("get_optimizer_observations").then(({ data }) => {
      if (alive && Array.isArray(data)) setObs(data as unknown as ObsEntry[]);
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
      {obs.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("forenseObsEmpty")}</p>
      ) : (
        <div className="space-y-3">
          {obs.map((o) => (
            <ForenseObservationRow key={o.month} o={o} />
          ))}
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t("forensePkgDisclaimer")}</p>
    </div>
  );
}
