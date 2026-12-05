import type { NavSub } from "@shared/support/support-nav-types";

// Sección CONTABILIDAD (8 páginas). Plan de cuentas (/accounting/chart): crear/editar cuenta, reporte.
// Libro diario (/accounting/journal): asiento manual, balanza, reporte. Cuentas por cobrar (/accounts-receivable):
// reporte, condonar. Cuentas por pagar (/accounting/payables): nueva factura, desde OC, antigüedad, pago.
// Estado de resultados, Balance general, Flujo de caja: período + PDF. Cierre (/accounting/period-close):
// cierre mensual, cierre fiscal, asiento de apertura.
const AC = "accounting";
export const CONTABILIDAD_SUBS: NavSub[] = [
  { key: "createAccount", to: "/accounting/chart", mod: AC, parent: "chartOfAccounts", hint: "subAcChartNew" },
  { key: "editAccount", to: "/accounting/chart", mod: AC, parent: "chartOfAccounts", hint: "subAcChartEdit" },
  { key: "generateReport", to: "/accounting/chart", mod: AC, parent: "chartOfAccounts", hint: "subAcChartReport" },
  { key: "newEntry", to: "/accounting/journal", mod: AC, parent: "generalLedger", hint: "subAcJournalNew" },
  { key: "trialBalance", to: "/accounting/journal", mod: AC, parent: "generalLedger", hint: "subAcJournalTrial" },
  { key: "generateReport", to: "/accounting/journal", mod: AC, parent: "generalLedger", hint: "subAcJournalReport" },
  { key: "debtsReport", to: "/accounts-receivable", mod: "accounts_receivable", parent: "accountsReceivable", hint: "subAcArReport" },
  { key: "forgiveDebt", to: "/accounts-receivable", mod: "accounts_receivable", parent: "accountsReceivable", hint: "subAcArForgive" },
  { key: "createBill", to: "/accounting/payables", mod: AC, parent: "accountsPayable", hint: "subAcApNew" },
  { key: "fromPurchaseOrder", to: "/accounting/payables", mod: AC, parent: "accountsPayable", hint: "subAcApFromPo" },
  { key: "apAging", to: "/accounting/payables", mod: AC, parent: "accountsPayable", hint: "subAcApAging" },
  { key: "registerPayment", to: "/accounting/payables", mod: AC, parent: "accountsPayable", hint: "subAcApPay" },
  { key: "generateReport", to: "/accounting/income-statement", mod: AC, parent: "incomeStatement", hint: "subAcIsReport" },
  { key: "generateReport", to: "/accounting/balance-sheet", mod: AC, parent: "balanceSheet", hint: "subAcBsReport" },
  { key: "generateReport", to: "/accounting/cash-flow", mod: AC, parent: "cashFlow", hint: "subAcCfReport" },
  { key: "monthClose", to: "/accounting/period-close", mod: AC, parent: "periodClose", hint: "subAcPcMonth" },
  { key: "fiscalYearClose", to: "/accounting/period-close", mod: AC, parent: "periodClose", hint: "subAcPcYear" },
  { key: "createOpeningEntry", to: "/accounting/period-close", mod: AC, parent: "periodClose", hint: "subAcPcOpening" },
];

export const CONTABILIDAD_SYNONYMS: Partial<Record<string, string[]>> = {
  createAccount: ["nueva cuenta", "crear cuenta contable", "alta de cuenta", "cuenta del plan"],
  editAccount: ["editar cuenta", "modificar cuenta contable"],
  newEntry: ["nuevo asiento", "asiento manual", "registrar asiento", "poliza"],
  trialBalance: ["balanza de comprobacion", "balanza", "sumas y saldos"],
  forgiveDebt: ["condonar deuda", "perdonar deuda", "cancelar deuda incobrable"],
  createBill: ["nueva factura de proveedor", "registrar factura", "cuenta por pagar"],
  fromPurchaseOrder: ["desde orden de compra", "factura desde oc", "convertir oc en factura"],
  apAging: ["antiguedad de saldos", "aging", "vencimientos por pagar"],
  registerPayment: ["pagar factura", "registrar pago", "abonar proveedor"],
  monthClose: ["cierre mensual", "cerrar mes", "cierre de periodo"],
  fiscalYearClose: ["cierre fiscal", "cierre anual", "cerrar ejercicio"],
  createOpeningEntry: ["asiento de apertura", "saldos iniciales", "apertura contable"],
};
