import { describe, it, expect } from "vitest";
import { buildBalanceSheetBody } from "./balance-sheet-pdf";
import type { BalanceSheet } from "../domain/financial-statements.types";

const bs: BalanceSheet = {
  asOfDate: "2026-11-12",
  assetsCurrent: [{ code: "1100", name: "Caja", balance: 5000 }], assetsCurrentTotal: 5000,
  assetsNonCurrent: [{ code: "1500", name: "Equipo", balance: 3000 }], assetsNonCurrentTotal: 3000,
  liabCurrent: [{ code: "2100", name: "Proveedores", balance: 2000 }], liabCurrentTotal: 2000,
  liabLongTerm: [], liabLongTermTotal: 0,
  equity: [{ code: "3100", name: "Capital", balance: 6000 }], equityTotal: 6000,
  summary: { totalAssets: 8000, totalLiabilities: 2000, totalEquity: 6000, totalLiabilitiesEquity: 8000, isBalanced: true, difference: 0 },
};

describe("buildBalanceSheetBody", () => {
  it("arma kpis y tablas, omite secciones vacías", () => {
    const body = buildBalanceSheetBody(bs, "Balance General", "2026-11-12");
    expect(body.title).toBe("Balance General");
    expect(body.date_from).toBe("2026-11-12");
    expect(body.kpis[0]).toEqual({ label: "Total activos", value: "$8000.00" });
    expect(body.kpis[3]?.label).toContain("✓");
    expect(body.tables).toHaveLength(4);
    expect(body.tables[0]?.rows[0]).toEqual(["1100", "Caja", "$5000.00"]);
    expect(body.tables[0]?.totals?.[0]).toEqual({ label: "Total activos corrientes", value: "$5000.00" });
  });

  it("formatea negativos en paréntesis", () => {
    const neg: BalanceSheet = { ...bs, equity: [{ code: "3900", name: "Pérdida", balance: -1000 }], equityTotal: -1000 };
    const body = buildBalanceSheetBody(neg, "x", "y");
    expect(body.tables.find((tb) => tb.title === "Patrimonio")?.rows[0]?.[2]).toBe("($1000.00)");
  });
});
