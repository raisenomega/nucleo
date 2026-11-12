import type { ReportBody } from "@shared/pdf/ReportPdf";
import type { BalanceSheet, BSAccount } from "@accounting/domain/financial-statements.types";

// Body-builder (puro) del Balance General → ReportBody. Negativos en paréntesis (formato contable).
// Secciones vacías se omiten. Hereda logo liviano + $ null-safe del pipeline PDF.
const $ = (n: number) => (n < 0 ? `($${Math.abs(n).toFixed(2)})` : `$${n.toFixed(2)}`);

function section(title: string, accts: readonly BSAccount[], total: number, totalLabel: string) {
  return {
    title, headers: ["Código", "Cuenta", "Saldo"],
    rows: accts.map((a) => [a.code, a.name, $(a.balance)]),
    totals: [{ label: totalLabel, value: $(total) }],
  };
}

export function buildBalanceSheetBody(bs: BalanceSheet, title: string, asOf: string): ReportBody {
  const s = bs.summary;
  const tables = [
    section("Activos corrientes", bs.assetsCurrent, bs.assetsCurrentTotal, "Total activos corrientes"),
    section("Activos no corrientes", bs.assetsNonCurrent, bs.assetsNonCurrentTotal, "Total activos no corrientes"),
    section("Pasivos corrientes", bs.liabCurrent, bs.liabCurrentTotal, "Total pasivos corrientes"),
    section("Pasivos a largo plazo", bs.liabLongTerm, bs.liabLongTermTotal, "Total pasivos a largo plazo"),
    section("Patrimonio", bs.equity, bs.equityTotal, "Total patrimonio"),
  ].filter((tb) => tb.rows.length > 0);
  return {
    title, date_from: asOf,
    kpis: [
      { label: "Total activos", value: $(s.totalAssets) },
      { label: "Total pasivos", value: $(s.totalLiabilities) },
      { label: "Total patrimonio", value: $(s.totalEquity) },
      { label: s.isBalanced ? "Pasivo + Patrimonio ✓" : "Pasivo + Patrimonio ✗", value: $(s.totalLiabilitiesEquity) },
    ],
    tables,
  };
}
