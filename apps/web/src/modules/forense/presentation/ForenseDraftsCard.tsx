import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { ForenseMonthSelect, fmtMonth, type MonthOpt } from "@forense/presentation/ForenseMonthSelect";
import { ForenseDraftRow, type DraftForm } from "@forense/presentation/ForenseDraftRow";
import { ForenseCedula480 } from "@forense/presentation/ForenseCedula480";
import { ForenseCedulaIVU } from "@forense/presentation/ForenseCedulaIVU";

type Data =
  | { state: "none" }
  | { state: "locked"; period: string }
  | { state: "unlocked"; period: string; forms: DraftForm[] };
type MonthRow = { month: string; status: string };

// FF-11a · Chip "Borradores": formas fillable que APLICAN al negocio (catálogo curado por entidad+jurisdicción)
// del mes elegido, con su estado. El llenado real con tus números llega por formulario (FF-11b+). Downstream, gated.
export function ForenseDraftsCard() {
  const { t, locale } = useI18n();
  const loc = locale === "en" ? "en-US" : "es-ES";
  const [months, setMonths] = useState<MonthOpt[]>([]);
  const [sel, setSel] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [openForm, setOpenForm] = useState<string | null>(null);
  useEffect(() => {
    void supabase.rpc("get_optimizer_months").then(({ data }) => {
      const r = (Array.isArray(data) ? (data as MonthRow[]) : []).filter((m) => m.status === "ready");
      setMonths(r.map((m) => ({ month: m.month, label: fmtMonth(m.month, loc) }))); setSel((s) => s || r[0]?.month || "");
    });
  }, [loc]);
  useEffect(() => {
    void supabase.rpc("get_forense_applicable_forms", sel ? { p_period_month: sel } : {})
      .then(({ data }) => setData((data as Data) ?? { state: "none" }));
  }, [sel]);
  if (!data || data.state === "none") return <p className="text-sm text-muted-foreground">{t("forenseDraftsNone")}</p>;
  const years = [...new Set(months.map((m) => Number(m.month.slice(0, 4))))].sort((a, b) => b - a);
  return (
    <div className="space-y-4">
      {!openForm && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-bold text-foreground">{t("forenseDraftsTitle")}</div>
            <p className="text-sm text-muted-foreground">{t("forenseDraftsHint")}</p>
          </div>
          {months.length > 0 && <ForenseMonthSelect value={sel} options={months} onChange={setSel} />}
        </div>
      )}
      {data.state === "locked" ? (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-5">
          <Lock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-bold text-foreground">{t("forenseDraftsLocked")}</span>
          <Link to="/planes" className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">{t("forensePkgUnlock")}</Link>
        </div>
      ) : openForm === "SC 2915" ? (
        <ForenseCedulaIVU months={months} onBack={() => setOpenForm(null)} />
      ) : openForm ? (
        <ForenseCedula480 years={years} onBack={() => setOpenForm(null)} />
      ) : (
        <ul className="space-y-2">
          {data.state === "unlocked" && data.forms.map((f) => <ForenseDraftRow key={f.code} f={f} onOpen={setOpenForm} />)}
        </ul>
      )}
      {!openForm && <p className="text-xs text-muted-foreground">{t("fiscalDisclaimer")}</p>}
    </div>
  );
}
