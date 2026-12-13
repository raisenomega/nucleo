import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { ForenseDeductionRow, type Deduction } from "@forense/presentation/ForenseDeductionRow";

type Filter = "all" | "federal" | "pr";

// Chip Deducciones (FF-4): lista el catálogo como REFERENCIA citable. El análisis de cuáles aplican
// a tu negocio y cuánto ahorras es parte del paquete mensual (motor FF-6/FF-10), no está aquí.
export function ForenseDeductions({ active }: { active: boolean }) {
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>("all");
  const [rows, setRows] = useState<Deduction[]>([]);
  useEffect(() => {
    let alive = true;
    const run = async () => {
      const { data } = await supabase.rpc("get_deductions_catalog", {
        p_jurisdiction: filter === "all" ? null : filter,
      });
      if (alive && Array.isArray(data)) setRows(data as unknown as Deduction[]);
    };
    void run();
    return () => {
      alive = false;
    };
  }, [filter]);
  const chips: Filter[] = ["all", "federal", "pr"];
  const label: Record<Filter, string> = { all: t("forenseDedAll"), federal: t("forenseDedFederal"), pr: t("forenseDedPR") };
  return (
    <div className="space-y-4">
      <div>
        <div className="text-sm font-bold text-foreground">{t("forenseTabDeducciones")}</div>
        <p className="text-sm text-muted-foreground">{t("forenseDedHint")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilter(c)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              filter === c ? "bg-primary text-primary-foreground" : "border border-border text-foreground"
            }`}
          >
            {label[c]}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("forenseDedEmpty")}</p>
      ) : (
        <div className="space-y-3">
          {rows.map((d) => (
            <ForenseDeductionRow key={d.code} d={d} active={active} />
          ))}
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t("fiscalDisclaimer")}</p>
    </div>
  );
}
