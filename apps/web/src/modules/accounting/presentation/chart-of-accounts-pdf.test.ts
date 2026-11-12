import { describe, it, expect } from "vitest";
import { buildChartOfAccountsBody } from "./chart-of-accounts-pdf";
import type { ChartAccount } from "../domain/chart-of-accounts.types";

const base = { tenantId: "t", parentId: null, parentName: null, isSystem: false, description: null } as const;
const accts: ChartAccount[] = [
  { ...base, id: "2", accountCode: "1100", accountName: "Caja", accountType: "asset", isHeader: false, normalBalance: "debit", active: false },
  { ...base, id: "1", accountCode: "1000", accountName: "Activos", accountType: "asset", isHeader: true, normalBalance: "debit", active: true },
  { ...base, id: "3", accountCode: "2000", accountName: "Proveedores", accountType: "liability", isHeader: false, normalBalance: "credit", active: true },
];

describe("buildChartOfAccountsBody", () => {
  it("ordena por código, mapea tipo/naturaleza/estado y cuenta activas", () => {
    const body = buildChartOfAccountsBody(accts, "Plan de cuentas");
    expect(body.title).toBe("Plan de cuentas");
    expect(body.kpis[0]).toEqual({ label: "Total cuentas", value: 3 });
    expect(body.kpis[1]?.value).toBe(2);
    expect(body.kpis[2]?.value).toBe(1);
    expect(body.tables[0]?.rows[0]).toEqual(["1000", "Activos", "Activo", "Deudora", "Activa"]);
    expect(body.tables[0]?.rows[1]).toEqual(["1100", "Caja", "Activo", "Deudora", "Inactiva"]);
    expect(body.tables[0]?.rows[2]?.[3]).toBe("Acreedora");
  });
});
