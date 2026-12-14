import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { Pagination } from "@shared/components/Pagination";
import { ForenseDeductionRow, type Deduction } from "@forense/presentation/ForenseDeductionRow";
import { ForenseMineTotal } from "@forense/presentation/ForenseMineTotal";
import { useForenseMineSavings } from "@forense/presentation/forense-mine-savings";
import { qualifies, type BizProfile } from "@forense/domain/forense-eligibility";

type Filter = "all" | "federal" | "pr" | "mine";
const PAGE_SIZE = 15;
const CHIPS: Filter[] = ["all", "federal", "pr", "mine"];

// Chip Deducciones (FF-4/FF-6a): catálogo citable paginado 15/pág + chip "Tu Negocio" (match determinista, sin IA).
// FF-13d.1/2: cifras reales del paquete por fila (savings por code) + total + selector de mes (Tu Negocio);
// downstream get_forense_deduction_savings + get_optimizer_months (vía useForenseMineSavings), sin tocar motor.
export function ForenseDeductions({ active }: { active: boolean }) {
  const { t, locale } = useI18n();
  const loc = locale === "en" ? "en-US" : "es-ES";
  const [filter, setFilter] = useState<Filter>("all");
  const [rows, setRows] = useState<Deduction[]>([]);
  const [profile, setProfile] = useState<BizProfile>({});
  const [revenue, setRevenue] = useState<number | null>(null);
  const { months, sel, setSel, byCode } = useForenseMineSavings(loc);
  const [page, setPage] = useState(1);
  useEffect(() => {
    void supabase.rpc("get_business_profile").then(({ data }) => setProfile((data as unknown as BizProfile) ?? {}));
    const n = new Date();
    void supabase.rpc("get_income_statement", { p_year: n.getFullYear(), p_month_from: 1, p_month_to: n.getMonth() + 1 })
      .then(({ data }) => setRevenue((data as { summary?: { totalRevenue?: number } } | null)?.summary?.totalRevenue ?? null));
  }, []);
  useEffect(() => {
    let alive = true;
    const juris = filter === "federal" || filter === "pr" ? filter : null;
    void supabase.rpc("get_deductions_catalog", { p_jurisdiction: juris }).then(({ data }) => {
      if (alive && Array.isArray(data)) { setRows(data as unknown as Deduction[]); setPage(1); }
    });
    return () => { alive = false; };
  }, [filter]);
  const label: Record<Filter, string> = { all: t("forenseDedAll"), federal: t("forenseDedFederal"), pr: t("forenseDedPR"), mine: t("forenseDedMine") };
  const matched = filter === "mine" ? rows.filter((d) => qualifies(d.eligibility, profile, revenue)) : rows;
  const shown = matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const noEntity = filter === "mine" && !profile.entity_type;
  const mineTotal = Object.values(byCode).reduce((a, b) => a + b, 0);
  return (
    <div className="space-y-4">
      <div>
        <div className="text-sm font-bold text-foreground">{t("forenseTabDeducciones")}</div>
        <p className="text-sm text-muted-foreground">{t("forenseDedHint")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {CHIPS.map((c) => (
          <button key={c} type="button" onClick={() => setFilter(c)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${filter === c ? "bg-primary text-primary-foreground" : "border border-border text-foreground"}`}>
            {label[c]}
          </button>
        ))}
      </div>
      {filter === "mine" && <ForenseMineTotal total={mineTotal} months={months} value={sel} onChange={setSel} />}
      {noEntity ? (
        <p className="text-sm text-muted-foreground">{t("forenseDedMineEmpty")}</p>
      ) : matched.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("forenseDedEmpty")}</p>
      ) : (
        <>
          <div className="space-y-3">
            {shown.map((d) => <ForenseDeductionRow key={d.code} d={d} active={active} savings={byCode[d.code]} />)}
          </div>
          <Pagination total={matched.length} page={page} pageSize={PAGE_SIZE} onPageChange={setPage} />
        </>
      )}
      <p className="text-xs text-muted-foreground">{t("fiscalDisclaimer")}</p>
    </div>
  );
}
