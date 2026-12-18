// FF-11c.2 · Plantilla canonica del documento #2 (Lista PBC "Prepared By Client"): 12 areas, 34 items
// impresos del spec v1.1 A.2.2. Contenido del documento (dato bilingue), no chrome de UI. El estado por item
// vive en pbc_item_status (..200). `auto` marca lo que NUCLEO puede derivar del GL (informativo, PDF-first).
export type PbcItem = { code: string; area: number; es: string; en: string; auto: boolean };
export type PbcArea = { n: number; es: string; en: string };

export const PBC_AREAS: PbcArea[] = [
  { n: 1, es: "Efectivo y equivalentes", en: "Cash and equivalents" }, { n: 2, es: "Cuentas por cobrar", en: "Accounts receivable" },
  { n: 3, es: "Inventario", en: "Inventory" }, { n: 4, es: "Activos fijos", en: "Fixed assets" },
  { n: 5, es: "Cuentas por pagar", en: "Accounts payable" }, { n: 6, es: "Nómina y beneficios", en: "Payroll and benefits" },
  { n: 7, es: "Impuestos", en: "Taxes" }, { n: 8, es: "Deudas y financiamiento", en: "Debt and financing" },
  { n: 9, es: "Capital y patrimonio", en: "Capital and equity" }, { n: 10, es: "Ingresos", en: "Revenue" },
  { n: 11, es: "Gastos", en: "Expenses" }, { n: 12, es: "Partes relacionadas", en: "Related parties" },
];

export const PBC_ITEMS: PbcItem[] = [
  { code: "1.1", area: 1, es: "Estados bancarios (12 meses)", en: "Bank statements (12 months)", auto: false },
  { code: "1.2", area: 1, es: "Conciliaciones bancarias", en: "Bank reconciliations", auto: true },
  { code: "1.3", area: 1, es: "Confirmaciones directas con banco", en: "Direct bank confirmations", auto: false },
  { code: "2.1", area: 2, es: "Aging report al cierre", en: "Aging report at close", auto: true },
  { code: "2.2", area: 2, es: "Confirmaciones de clientes top 20", en: "Top 20 customer confirmations", auto: false },
  { code: "2.3", area: 2, es: "Provisión de incobrables + metodología", en: "Allowance for doubtful accounts + methodology", auto: false },
  { code: "3.1", area: 3, es: "Count físico al cierre", en: "Physical count at close", auto: false },
  { code: "3.2", area: 3, es: "Valuación método + políticas", en: "Valuation method + policies", auto: false },
  { code: "3.3", area: 3, es: "Obsoletos identificados", en: "Obsolete items identified", auto: false },
  { code: "4.1", area: 4, es: "Listado completo con fecha compra + depreciación acumulada", en: "Full listing with purchase date + accumulated depreciation", auto: true },
  { code: "4.2", area: 4, es: "Soporte de adiciones y bajas del año", en: "Support for additions and disposals of the year", auto: false },
  { code: "4.3", area: 4, es: "Policy capitalization threshold", en: "Capitalization threshold policy", auto: false },
  { code: "5.1", area: 5, es: "Aging AP al cierre", en: "AP aging at close", auto: true },
  { code: "5.2", area: 5, es: "Confirmaciones de proveedores top 20", en: "Top 20 vendor confirmations", auto: false },
  { code: "5.3", area: 5, es: "Pasivos no registrados (search)", en: "Unrecorded liabilities search", auto: false },
  { code: "6.1", area: 6, es: "Resumen anual por empleado", en: "Annual summary per employee", auto: true },
  { code: "6.2", area: 6, es: "Reconciliación 941 vs libros", en: "941 vs books reconciliation", auto: false },
  { code: "6.3", area: 6, es: "W-2 / W-2PR distribución", en: "W-2 / W-2PR distribution", auto: false },
  { code: "7.1", area: 7, es: "Planillas radicadas (todas las jurisdicciones)", en: "Filed returns (all jurisdictions)", auto: false },
  { code: "7.2", area: 7, es: "Pagos estimados", en: "Estimated payments", auto: true },
  { code: "7.3", area: 7, es: "Saldos pendientes", en: "Outstanding balances", auto: true },
  { code: "8.1", area: 8, es: "Contratos de préstamo", en: "Loan agreements", auto: false },
  { code: "8.2", area: 8, es: "Amortizaciones", en: "Amortization schedules", auto: true },
  { code: "8.3", area: 8, es: "Covenants compliance", en: "Covenants compliance", auto: false },
  { code: "9.1", area: 9, es: "Estado de cambios en patrimonio", en: "Statement of changes in equity", auto: true },
  { code: "9.2", area: 9, es: "Distribuciones a dueños", en: "Distributions to owners", auto: true },
  { code: "9.3", area: 9, es: "Aportes de capital", en: "Capital contributions", auto: true },
  { code: "10.1", area: 10, es: "Breakdown por línea de negocio", en: "Breakdown by business line", auto: true },
  { code: "10.2", area: 10, es: "Cutoff test (ingresos cercanos al cierre)", en: "Cutoff test (revenue near close)", auto: false },
  { code: "11.1", area: 11, es: "Breakdown por categoría", en: "Breakdown by category", auto: true },
  { code: "11.2", area: 11, es: "Transacciones inusuales / grandes", en: "Unusual / large transactions", auto: false },
  { code: "12.1", area: 12, es: "Transacciones con dueños", en: "Transactions with owners", auto: false },
  { code: "12.2", area: 12, es: "Transacciones intercompañía", en: "Intercompany transactions", auto: false },
  { code: "12.3", area: 12, es: "Préstamos a / de dueños", en: "Loans to / from owners", auto: false },
];
