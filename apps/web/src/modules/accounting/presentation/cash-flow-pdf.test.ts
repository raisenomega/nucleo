import { describe, it, expect } from "vitest";
import { buildCashFlowBody } from "./cash-flow-pdf";
import type { CashFlowStatement } from "../domain/financial-statements.types";

const cf: CashFlowStatement = {
  period: { year: 2026, monthFrom: 1, monthTo: 3 },
  operating: {
    netIncome: 1000,
    adjustments: [{ label: "Depreciación", code: "x", amount: 200 }],
    workingCapital: [{ label: "cuentas por cobrar", code: "y", change: -150, description: "Aumento" }],
    total: 1050,
  },
  investing: { items: [{ label: "Compra equipo", code: "z", amount: -500 }], total: -500 },
  financing: { items: [], total: 0 },
  summary: { netChange: 550, cashBeginning: 1000, cashEnding: 1550, verification: true },
};

describe("buildCashFlowBody", () => {
  it("arma operación/inversión, omite financiamiento total 0, y KPIs", () => {
    const body = buildCashFlowBody(cf, "Flujo de Caja", "01–03/2026");
    expect(body.title).toBe("Flujo de Caja");
    expect(body.kpis[0]).toEqual({ label: "Efectivo inicial", value: "$1000.00" });
    expect(body.kpis[1]?.value).toBe("$550.00");
    expect(body.tables).toHaveLength(2);
    expect(body.tables[0]?.rows[0]).toEqual(["Utilidad neta", "$1000.00"]);
    expect(body.tables[0]?.rows[2]).toEqual(["Aumento cuentas por cobrar", "($150.00)"]);
    expect(body.tables[0]?.totals?.[0]).toEqual({ label: "Flujo neto de operación", value: "$1050.00" });
    expect(body.tables[1]?.title).toBe("Actividades de inversión");
    expect(body.tables[1]?.rows[0]?.[1]).toBe("($500.00)");
  });
});
