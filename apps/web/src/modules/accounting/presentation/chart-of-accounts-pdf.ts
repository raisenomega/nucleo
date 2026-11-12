import type { ReportBody } from "@shared/pdf/ReportPdf";
import type { ChartAccount, AccountType, NormalBalance } from "@accounting/domain/chart-of-accounts.types";

// Body-builder (puro) del Plan de Cuentas → ReportBody. Lista plana ordenada por código.
const TYPE: Record<AccountType, string> = {
  asset: "Activo", liability: "Pasivo", equity: "Patrimonio", revenue: "Ingreso", expense: "Gasto", cogs: "Costo de ventas",
};
const NAT: Record<NormalBalance, string> = { debit: "Deudora", credit: "Acreedora" };

export function buildChartOfAccountsBody(accounts: readonly ChartAccount[], title: string): ReportBody {
  const rows = [...accounts]
    .sort((a, b) => a.accountCode.localeCompare(b.accountCode))
    .map((a) => [a.accountCode, a.accountName, TYPE[a.accountType], NAT[a.normalBalance], a.active ? "Activa" : "Inactiva"]);
  const active = accounts.filter((a) => a.active).length;
  return {
    title,
    kpis: [
      { label: "Total cuentas", value: accounts.length },
      { label: "Activas", value: active },
      { label: "Inactivas", value: accounts.length - active },
    ],
    tables: [{ title: "Cuentas", headers: ["Código", "Cuenta", "Tipo", "Naturaleza", "Estado"], rows }],
  };
}
