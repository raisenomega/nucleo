import { describe, it, expect } from "vitest";
import { buildCedula480_2, type IncomeStmt, type PkgDeduction } from "@forense/domain/fill-480-2";

const income: IncomeStmt = {
  opex: [
    { code: "6600", name: "Mantenimiento", amount: 410.27 },
    { code: "6100", name: "Nómina y Beneficios", amount: 3900 },
  ],
  summary: {
    totalRevenue: 26045, totalCogs: 8684.64, grossProfit: 17360.36,
    totalOpex: 9283.12, totalNonOp: 888.14, netIncome: 7189.1,
  },
};
const deductions: PkgDeduction[] = [
  { source_account: "6600 Mantenimiento (nov-2026)", statute_citation: "IRC §162(a) / Sec. 1033.01 CRIPR 2011" },
];

describe("buildCedula480_2", () => {
  const c = buildCedula480_2(income, deductions, 2026);
  const byId = (id: string) => c.lines.find((l) => l.id === id);
  it("coloca el ingreso bruto y el ingreso neto reales del GL", () => {
    expect(byId("ingreso_bruto")?.amount).toBe(26045);
    expect(byId("ingreso_neto")?.amount).toBe(7189.1);
  });
  it("deja la contribución SIN monto (tasa en flujo → la aplica el CPA)", () => {
    expect(byId("contribucion")?.amount).toBeNull();
    expect(byId("contribucion")?.note).toContain("CPA");
  });
  it("arma el anejo de deducciones y pega la cita por cuenta (sin inventar la que falta)", () => {
    const row = c.deduction_schedule.find((r) => r.code === "6600");
    expect(row?.amount).toBe(410.27);
    expect(row?.citation).toContain("1033.01");
    expect(c.deduction_schedule.find((r) => r.code === "6100")?.citation).toBeNull();
  });
  it("marca BORRADOR y el año fiscal", () => {
    expect(c.disclaimer).toContain("BORRADOR");
    expect(c.fiscal_year).toBe(2026);
  });
});
