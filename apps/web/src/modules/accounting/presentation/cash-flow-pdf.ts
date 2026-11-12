import type { ReportBody } from "@shared/pdf/ReportPdf";
import type { CashFlowStatement } from "@accounting/domain/financial-statements.types";

// Body-builder (puro) del Flujo de Caja → ReportBody. Negativos en paréntesis; inversión/financiamiento
// se omiten si su total es 0 (igual que la vista en pantalla). Hereda logo liviano + $ null-safe.
const $ = (n: number) => (n < 0 ? `($${Math.abs(n).toFixed(2)})` : `$${n.toFixed(2)}`);

export function buildCashFlowBody(cf: CashFlowStatement, title: string, period: string): ReportBody {
  const op: (string | number)[][] = [["Utilidad neta", $(cf.operating.netIncome)]];
  cf.operating.adjustments.forEach((a) => op.push([a.label, $(a.amount)]));
  cf.operating.workingCapital.forEach((w) => op.push([`${w.description} ${w.label}`.trim(), $(w.change)]));
  const tables: ReportBody["tables"] = [
    { title: "Actividades de operación", headers: ["Concepto", "Monto"], rows: op,
      totals: [{ label: "Flujo neto de operación", value: $(cf.operating.total) }] },
  ];
  if (cf.investing.total !== 0) tables.push({ title: "Actividades de inversión", headers: ["Concepto", "Monto"],
    rows: cf.investing.items.map((i) => [i.label, $(i.amount)]),
    totals: [{ label: "Flujo neto de inversión", value: $(cf.investing.total) }] });
  if (cf.financing.total !== 0) tables.push({ title: "Actividades de financiamiento", headers: ["Concepto", "Monto"],
    rows: cf.financing.items.map((i) => [i.label, $(i.amount)]),
    totals: [{ label: "Flujo neto de financiamiento", value: $(cf.financing.total) }] });
  const s = cf.summary;
  return {
    title, date_from: period,
    kpis: [
      { label: "Efectivo inicial", value: $(s.cashBeginning) },
      { label: "Cambio neto", value: $(s.netChange) },
      { label: "Efectivo final", value: $(s.cashEnding) },
      { label: "Flujo de operación", value: $(cf.operating.total) },
    ],
    tables,
  };
}
