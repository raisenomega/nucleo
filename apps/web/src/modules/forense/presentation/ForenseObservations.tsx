import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { Pagination } from "@shared/components/Pagination";
import { ForenseObsMonthRow, type ObsMonth } from "@forense/presentation/ForenseObsMonthRow";

const PAGE_SIZE = 12;

// Chip Observaciones del Equipo (FF-6c.4b): bitácora conversacional — filas por mes (patrón Paquetes) que
// despliegan las observaciones tipadas del equipo. Lee la tabla optimizer_observations vía RPC gateada.
export function ForenseObservations() {
  const { t } = useI18n();
  const [months, setMonths] = useState<ObsMonth[]>([]);
  const [page, setPage] = useState(1);
  useEffect(() => {
    let alive = true;
    void supabase.rpc("get_optimizer_observations").then(({ data }) => {
      if (alive && Array.isArray(data)) { setMonths(data as unknown as ObsMonth[]); setPage(1); }
    });
    return () => {
      alive = false;
    };
  }, []);
  const shown = months.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <div className="space-y-4">
      <div>
        <div className="text-sm font-bold text-foreground">{t("forenseTabObservaciones")}</div>
        <p className="text-sm text-muted-foreground">{t("forenseObsHint")}</p>
      </div>
      {months.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("forenseObsEmpty")}</p>
      ) : (
        <>
          <div className="space-y-2">
            {shown.map((m) => (
              <ForenseObsMonthRow key={m.month} m={m} />
            ))}
          </div>
          <Pagination total={months.length} page={page} pageSize={PAGE_SIZE} onPageChange={setPage} />
        </>
      )}
      <p className="text-xs text-muted-foreground">{t("forensePkgDisclaimer")}</p>
    </div>
  );
}
