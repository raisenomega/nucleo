import { describe, it, expect } from "vitest";
import { buildCedulaIVU } from "@forense/domain/fill-sc2915";
import { classifySC2915 } from "@forense/domain/form-sc2915-map";
import type { IncomeStmt, OfficialLine } from "@forense/domain/fill-480-2";

const income: IncomeStmt = {
  revenue: [{ code: "4100", name: "Servicios", amount: 10000 }, { code: "4200", name: "Productos", amount: 5000 }],
  summary: { totalRevenue: 15000, totalCogs: 0, grossProfit: 15000, totalOpex: 0, totalNonOp: 0, netIncome: 15000 },
};
const line = (parte: string, line_no: string, label: string): OfficialLine =>
  ({ parte, block: null, line_no, label, requires_aup: false, requires_informativa: false });
const official: OfficialLine[] = [
  line("2", "2(a)(i)", "Propiedad mueble tangible"), line("2", "2(a)(iii)", "Servicios tributables"),
  line("2", "2(d)", "Total 10.5%"), line("7", "7(a)", "Total de ventas"),
  line("10", "10(c)", "Contribución 10.5%"), line("14", "14(e)", "Impuesto municipal"), line("15", "15(d)", "A pagar"),
];
const obligation = { amount: 408.25, citation: "Subtítulo DD (IVU)", method: "SURI", due_date: "2027-01-20" };
const profile = { legal_name: "Z Ramos Enterprise Corp.", entity_type: "corporation", fiscal_state: "PR" };

describe("buildCedulaIVU", () => {
  it("clasifica ventas: productos→tangible, servicios→servicios tributables", () => {
    expect(classifySC2915("4200", "Productos")).toBe("2(a)(i)");
    expect(classifySC2915("4100", "Servicios")).toBe("2(a)(iii)");
    expect(classifySC2915("9999", "Venta de mercancía")).toBe("2(a)(i)");
  });
  it("suma la base 10.5% y computa estatal + municipal", () => {
    const c = buildCedulaIVU(income, obligation, official, "2026-12-01", "Rev. 14 mar 25", profile);
    expect(c.totals.base_10_5).toBe(15000);
    expect(c.totals.ventas_totales).toBe(15000);
    expect(c.totals.contrib_estatal).toBe(1575);
    expect(c.totals.contrib_municipal).toBe(150);
    expect(c.totals.contrib_total).toBe(1725);
  });
  it("cruza con la estructura oficial + encabezado mensual + estimación", () => {
    const c = buildCedulaIVU(income, obligation, official, "2026-12-01", "Rev. 14 mar 25", profile);
    expect(c.header.contribuyente).toBe("Z Ramos Enterprise Corp.");
    expect(c.header.periodo).toContain("diciembre");
    expect(c.header.periodo).toContain("2026");
    expect(c.estimate?.amount).toBe(408.25);
    const l2d = c.lines.find((l) => l.line_no === "2(d)");
    expect(l2d?.label).toBe("Total 10.5%");
    expect(l2d?.amount).toBe(15000);
  });
  it("no inventa cuando no hay ventas", () => {
    const empty: IncomeStmt = { revenue: [], summary: income.summary };
    const c = buildCedulaIVU(empty, null, official, "2026-12-01", "Rev. 14 mar 25", profile);
    expect(c.totals.contrib_total).toBe(0);
    expect(c.estimate).toBeNull();
  });
});
