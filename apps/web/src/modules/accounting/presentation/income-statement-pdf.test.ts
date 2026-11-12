import { describe, it, expect } from "vitest";
import { buildIncomeStatementBody } from "./income-statement-pdf";
import type { IncomeStatement } from "../domain/financial-statements.types";

const st: IncomeStatement = {
  period: { year: 2026, monthFrom: 1, monthTo: 3 },
  revenue: [{ code: "4000", name: "Ventas", amount: 1000 }],
  cogs: [{ code: "5000", name: "Costo", amount: 400 }],
  opex: [{ code: "6000", name: "Sueldos", amount: 200 }],
  nonop: [],
  summary: {
    totalRevenue: 1000, totalCogs: 400, grossProfit: 600, grossMarginPct: 60,
    totalOpex: 200, operatingIncome: 400, operatingMarginPct: 40,
    totalNonOp: 0, netIncome: 400, netMarginPct: 40,
  },
};

describe("buildIncomeStatementBody", () => {
  it("arma kpis y tablas con montos formateados", () => {
    const body = buildIncomeStatementBody(st, "Estado de Resultados", "01–03/2026");
    expect(body.title).toBe("Estado de Resultados");
    expect(body.date_from).toBe("01–03/2026");
    expect(body.kpis[0]).toEqual({ label: "Ingresos", value: "$1000.00" });
    expect(body.kpis[3]?.value).toBe("$400.00");
    expect(body.tables).toHaveLength(3);
    expect(body.tables[0]?.rows[0]).toEqual(["4000", "Ventas", "$1000.00"]);
    expect(body.tables[1]?.rows[0]?.[2]).toBe("($400.00)");
    expect(body.tables[0]?.totals?.[0]).toEqual({ label: "Total ingresos", value: "$1000.00" });
  });

  it("incluye tabla de no operativos solo si hay cuentas", () => {
    const withNonop: IncomeStatement = {
      ...st, nonop: [{ code: "7000", name: "Interés", amount: 50 }],
      summary: { ...st.summary, totalNonOp: 50 },
    };
    expect(buildIncomeStatementBody(withNonop, "x", "y").tables).toHaveLength(4);
  });
});
