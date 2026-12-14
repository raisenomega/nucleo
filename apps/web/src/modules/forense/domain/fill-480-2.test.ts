import { describe, it, expect } from "vitest";
import { buildCedula480_2, type IncomeStmt, type OfficialLine, type PkgDeduction } from "@forense/domain/fill-480-2";

const official: OfficialLine[] = [
  { parte: "I", block: "C", line_no: "11", label: "Ingreso de servicios", requires_aup: false, requires_informativa: false },
  { parte: "I", block: "A", line_no: "1", label: "Ventas de bienes", requires_aup: false, requires_informativa: false },
  { parte: "II", block: "A", line_no: "3", label: "Salarios", requires_aup: false, requires_informativa: true },
  { parte: "II", block: "C", line_no: "37", label: "Reparaciones y mantenimiento", requires_aup: true, requires_informativa: false },
  { parte: "II", block: "C", line_no: "55", label: "Otras deducciones", requires_aup: true, requires_informativa: false },
  { parte: "V", block: null, line_no: "2", label: "Compra de materiales", requires_aup: false, requires_informativa: false },
];
const income: IncomeStmt = {
  revenue: [{ code: "4100", name: "Servicios", amount: 20020 }, { code: "4200", name: "Productos", amount: 1050 }],
  cogs: [{ code: "5100", name: "Costo de Materiales", amount: 8684.64 }],
  opex: [{ code: "6100", name: "Nómina", amount: 3900 }, { code: "6600", name: "Mantenimiento", amount: 410.27 }],
  nonop: [{ code: "7200", name: "Mermas", amount: 888.14 }],
  summary: { totalRevenue: 26045, totalCogs: 8684.64, grossProfit: 17360.36, totalOpex: 9283.12, totalNonOp: 888.14, netIncome: 7189.1 },
};
const deductions: PkgDeduction[] = [{ source_account: "6600 Mantenimiento (nov-2026)", statute_citation: "IRC §162(a) / Sec. 1033.01 CRIPR 2011" }];
const profile = { legal_name: "Z Ramos Enterprise Corp.", ein: "66-1234567", entity_type: "corporation", fiscal_state: "PR", business_type: "servicios" };

describe("buildCedula480_2 (detallada)", () => {
  const c = buildCedula480_2(income, deductions, official, 2026, "Rev. 06.25", profile);
  const at = (parte: string, line_no: string) => c.lines.find((l) => l.parte === parte && l.line_no === line_no);
  it("clasifica servicios a Parte I L11 y ventas a L1", () => {
    expect(at("I", "11")?.amount).toBe(20020);
    expect(at("I", "1")?.amount).toBe(1050);
  });
  it("mapea mantenimiento a II L37 con flag AUP + cita; mermas (desconocida) a II L55 (fallback honesto)", () => {
    expect(at("II", "37")?.amount).toBe(410.27);
    expect(at("II", "37")?.requires_aup).toBe(true);
    expect(at("II", "37")?.citation).toContain("1033.01");
    expect(at("II", "55")?.amount).toBe(888.14);
  });
  it("marca informativa en salarios (II L3) y lleva COGS a Parte V L2", () => {
    expect(at("II", "3")?.requires_informativa).toBe(true);
    expect(at("V", "2")?.amount).toBe(8684.64);
  });
  it("totales reales + contribución a cargo del CPA + revisión", () => {
    expect(c.totals.ingresos).toBe(26045);
    expect(c.totals.ingreso_neto).toBe(7189.1);
    expect(c.tax_note).toContain("CPA");
    expect(c.revision).toBe("Rev. 06.25");
  });
  it("encabezado de identidad desde el perfil (dash honesto en lo que falta)", () => {
    expect(c.header.contribuyente).toBe("Z Ramos Enterprise Corp.");
    expect(c.header.ein).toBe("66-1234567");
    expect(c.header.tipo_entidad).toBe("Corporación");
    expect(c.header.lugar_incorporacion).toBe("Doméstica (PR)");
    expect(c.header.registro_comerciante).toBe("—");
    expect(c.header.periodo).toContain("2026");
  });
});
