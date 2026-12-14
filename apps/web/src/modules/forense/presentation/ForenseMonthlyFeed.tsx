import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { Pagination } from "@shared/components/Pagination";
import { ForenseMonthRow, type OptimizerMonth } from "@forense/presentation/ForenseMonthRow";

const PAGE_SIZE = 12;

// Chip Paquetes (FF-5): feed mensual IGUALA desde el GL activo. Esqueleto — los runs aún son placeholder;
// el paquete real lo genera el motor (FF-6) y el desbloqueo por mes lo voltea el webhook de plataforma (FF-9).
export function ForenseMonthlyFeed({ active }: { active: boolean }) {
  const { t } = useI18n();
  const [months, setMonths] = useState<OptimizerMonth[]>([]);
  const [page, setPage] = useState(1);
  useEffect(() => {
    let alive = true;
    const run = async () => {
      const { data } = await supabase.rpc("get_optimizer_months");
      if (alive && Array.isArray(data)) { setMonths(data as unknown as OptimizerMonth[]); setPage(1); }
    };
    void run();
    return () => {
      alive = false;
    };
  }, []);
  const shown = months.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <div className="space-y-4">
      <div>
        <div className="text-sm font-bold text-foreground">{t("forenseTabPaquetes")}</div>
        <p className="text-sm text-muted-foreground">{active ? t("forensePkgHint") : t("forensePkgHintInactive")}</p>
      </div>
      {months.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("forensePkgEmpty")}</p>
      ) : (
        <>
          <div className="space-y-2">
            {shown.map((m) => (
              <ForenseMonthRow key={m.month} m={m} />
            ))}
          </div>
          <Pagination total={months.length} page={page} pageSize={PAGE_SIZE} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
