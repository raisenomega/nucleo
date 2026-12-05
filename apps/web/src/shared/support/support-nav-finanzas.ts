import type { NavSub } from "@shared/support/support-nav-types";

// Sección FINANZAS (5 páginas). INGRESOS (/income): nuevo, reporte PDF, detalle. GASTOS (/expenses): nuevo,
// reporte, detalle. RECURRENTES (/recurring): nuevo, editar. EXTRAORDINARIOS (/extraordinary): nuevo, reporte,
// detalle. CONCILIACIÓN (/reconciliation): reporte fiscal, cuenta bancaria, depósito, saldo, importar banco.
export const FINANZAS_SUBS: NavSub[] = [
  { key: "newIncome", to: "/income", mod: "income", parent: "income", hint: "subFinIncNew" },
  { key: "incomeReport", to: "/income", mod: "income", parent: "income", hint: "subFinIncReport" },
  { key: "incomeDetail", to: "/income", mod: "income", parent: "income", hint: "subFinIncDetail" },
  { key: "newExpense", to: "/expenses", mod: "expenses", parent: "expenses", hint: "subFinExpNew" },
  { key: "expenseReport", to: "/expenses", mod: "expenses", parent: "expenses", hint: "subFinExpReport" },
  { key: "expenseDetail", to: "/expenses", mod: "expenses", parent: "expenses", hint: "subFinExpDetail" },
  { key: "addRecurring", to: "/recurring", mod: "recurring", parent: "recurringExpenses", hint: "subFinRecNew" },
  { key: "recurringEdit", to: "/recurring", mod: "recurring", parent: "recurringExpenses", hint: "subFinRecEdit" },
  { key: "newExtraordinary", to: "/extraordinary", mod: "extraordinary", parent: "extraordinary", hint: "subFinExtNew" },
  { key: "extraordinaryReport", to: "/extraordinary", mod: "extraordinary", parent: "extraordinary", hint: "subFinExtReport" },
  { key: "extraordinaryDetail", to: "/extraordinary", mod: "extraordinary", parent: "extraordinary", hint: "subFinExtDetail" },
  { key: "fiscalReport", to: "/reconciliation", mod: "reconciliation", parent: "reconciliation", hint: "subFinFiscal" },
  { key: "bankAccount", to: "/reconciliation", mod: "reconciliation", parent: "reconciliation", hint: "subFinAccount" },
  { key: "deposit", to: "/reconciliation", mod: "reconciliation", parent: "reconciliation", hint: "subFinDeposit" },
  { key: "bankBalance", to: "/reconciliation", mod: "reconciliation", parent: "reconciliation", hint: "subFinBalance" },
  { key: "bankImport", to: "/reconciliation", mod: "reconciliation", parent: "reconciliation", hint: "subFinImport" },
];

export const FINANZAS_SYNONYMS: Partial<Record<string, string[]>> = {
  incomeReport: ["reporte de ingresos", "pdf de ingresos", "exportar ingresos"],
  expenseReport: ["reporte de gastos", "pdf de gastos", "exportar gastos"],
  extraordinaryReport: ["reporte de extraordinarios", "pdf extraordinarios", "exportar extraordinarios"],
  incomeDetail: ["detalle de ingreso", "ver ingreso", "ficha de ingreso"],
  recurringEdit: ["editar recurrente", "modificar gasto recurrente", "cambiar suscripcion"],
  bankImport: ["importar banco", "conciliar movimientos", "importar estado de cuenta", "subir movimientos del banco"],
};
