import { useState } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { PLANES_COPY } from "./planes.copy";
import { FORENSE_ADDON } from "./addons.data";
import { type MonthRow } from "./forense-activate";
import { curMonthStr, yearsWithData, yearCells } from "./month-cells";

const MES = {
  es: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

// Calendario de meses anteriores: chevron de año + fila de 12 meses. Casilla solo en meses comprables.
export function ForenseMonthGrid({ rows, sel, toggle }: { rows: MonthRow[]; sel: Set<string>; toggle: (m: string) => void }) {
  const { locale } = useI18n();
  const c = PLANES_COPY[locale];
  const price = Number(FORENSE_ADDON.price);
  const cur = curMonthStr();
  const years = yearsWithData(rows);
  const [year, setYear] = useState<number | null>(null);
  const y = year ?? years[0] ?? new Date().getFullYear();
  const cells = yearCells(y, rows, cur);
  const empty = years.length === 0;
  const base = "flex flex-col items-center gap-0.5 rounded-lg border px-1 py-1.5 text-[11px] font-bold";
  return (
    <section>
      <div className="flex items-center justify-between">
        <div className="text-sm font-bold text-foreground">{c.activateBackTitle}</div>
        {!empty && (
          <select value={y} onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-lg border border-border bg-card px-2 py-1 text-sm font-bold text-foreground">
            {years.map((yy) => <option key={yy} value={yy}>{yy}</option>)}
          </select>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{c.activateBackHint}</p>
      {empty ? (
        <p className="mt-2 text-sm text-muted-foreground">{c.activateBackEmpty}</p>
      ) : (
        <div className="mt-2 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
          {cells.map((cell, i) => {
            const on = sel.has(cell.month);
            if (cell.state === "available")
              return (
                <button key={cell.month} type="button" onClick={() => toggle(cell.month)}
                  className={`${base} ${on ? "border-amber-500 bg-amber-50 text-amber-700" : "border-border text-foreground hover:bg-secondary"}`}>
                  {MES[locale][i]}
                  {on ? <Check className="h-3 w-3" /> : <span>${price}</span>}
                </button>
              );
            const paid = cell.state === "aldia";
            return (
              <div key={cell.month} title={paid ? c.activateCellPaid : c.activateCellNone}
                className={`${base} border-transparent ${paid ? "bg-emerald-50 text-emerald-600" : "bg-muted/40 text-muted-foreground"}`}>
                {MES[locale][i]}
                {paid ? <Check className="h-3 w-3" /> : <span>—</span>}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
