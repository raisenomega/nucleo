import type { ReportBody } from "@shared/pdf/ReportPdf";
import type { IncomeStatement, StatementAccount } from "@accounting/domain/financial-statements.types";

// Body-builder (puro) del Estado de Resultados → ReportBody para reportDoc/ReportPdf.
// Costos/gastos en paréntesis (formato contable); KPIs con márgenes. Hereda logo liviano + $ null-safe del pipeline.
const $ = (n: number) => `$${n.toFixed(2)}`;
const paren = (n: number) => `($${Math.abs(n).toFixed(2)})`;

function section(title: string, accts: readonly StatementAccount[], cost: boolean, totalLabel: string, total: number) {
  return {
    title, headers: ["Código", "Cuenta", "Monto"],
    rows: accts.map((a) => [a.code, a.name, cost ? paren(a.amount) : $(a.amount)]),
    totals: [{ label: totalLabel, value: cost ? paren(total) : $(total) }],
  };
}

export function buildIncomeStatementBody(st: IncomeStatement, title: string, period: string): ReportBody {
  const s = st.summary;
  const tables = [
    section("Ingresos", st.revenue, false, "Total ingresos", s.totalRevenue),
    section("Costo de ventas", st.cogs, true, "Total costo de ventas", s.totalCogs),
    section("Gastos operativos", st.opex, true, "Total gastos operativos", s.totalOpex),
  ];
  if (st.nonop.length > 0) tables.push(section("No operativos", st.nonop, true, "Total no operativos", s.totalNonOp));
  return {
    title, date_from: period,
    kpis: [
      { label: "Ingresos", value: $(s.totalRevenue) },
      { label: `Utilidad bruta (${s.grossMarginPct}%)`, value: $(s.grossProfit) },
      { label: `Utilidad operativa (${s.operatingMarginPct}%)`, value: $(s.operatingIncome) },
      { label: `Utilidad neta (${s.netMarginPct}%)`, value: $(s.netIncome) },
    ],
    tables,
  };
}
