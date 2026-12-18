// FF-11f.2 · Documento #1: las 10 secciones del Manual de Políticas (títulos bilingües) + el texto dinámico
// que se deriva de los ajustes reales del tenant (método contable, inventario, nómina). Contenido del documento.
export type PmLine = { es: string; en: string };
export type PmData = { basis: string; costing: string; weekly: number; ot: number; framework: string };

export const PM_TITLES: PmLine[] = [
  { es: "1. Marco de información financiera", en: "1. Financial reporting framework" },
  { es: "2. Método contable", en: "2. Accounting method" },
  { es: "3. Reconocimiento de ingresos", en: "3. Revenue recognition" },
  { es: "4. Reconocimiento de gastos", en: "4. Expense recognition" },
  { es: "5. Política de depreciación", en: "5. Depreciation policy" },
  { es: "6. Política de inventarios", en: "6. Inventory policy" },
  { es: "7. Política de CxC y CxP", en: "7. AR and AP policy" },
  { es: "8. Política de nómina y beneficios", en: "8. Payroll and benefits policy" },
  { es: "9. Política de efectivo y bancos", en: "9. Cash and banking policy" },
  { es: "10. Cambios y revisiones", en: "10. Changes and revisions" },
];

export function pmFramework(framework: string): PmLine {
  return framework === "ifrs"
    ? { es: "Los estados financieros se preparan conforme a las NIIF (IFRS).", en: "The financial statements are prepared under IFRS." }
    : { es: "Los estados financieros se preparan conforme a los principios de contabilidad generalmente aceptados en EE.UU. (US GAAP).", en: "The financial statements are prepared under US generally accepted accounting principles (US GAAP)." };
}
export function pmMethod(basis: string): PmLine {
  return basis === "accrual"
    ? { es: "La empresa usa el método de acumulación (accrual): registra los hechos cuando ocurren, no cuando se cobra o paga.", en: "The company uses the accrual method: it records events when they occur, not when cash is received or paid." }
    : { es: "La empresa usa el método de efectivo (cash): registra ingresos y gastos cuando se cobran o se pagan.", en: "The company uses the cash method: it records income and expenses when received or paid." };
}
export function pmRevenue(basis: string): PmLine {
  return basis === "accrual"
    ? { es: "El ingreso se reconoce cuando se gana (bien entregado o servicio prestado), con independencia del cobro.", en: "Revenue is recognized when earned (good delivered or service rendered), independent of collection." }
    : { es: "El ingreso se reconoce cuando se recibe el efectivo del cliente.", en: "Revenue is recognized when cash is received from the customer." };
}
export function pmExpense(basis: string): PmLine {
  return basis === "accrual"
    ? { es: "El gasto se reconoce cuando se incurre, apareado contra el ingreso del período.", en: "Expense is recognized when incurred, matched against the period's revenue." }
    : { es: "El gasto se reconoce cuando se paga.", en: "Expense is recognized when paid." };
}
export function pmInventory(costing: string): PmLine {
  return costing === "fifo"
    ? { es: "El inventario se valora por el método PEPS (FIFO): primero en entrar, primero en salir.", en: "Inventory is valued using FIFO: first in, first out." }
    : { es: "El inventario se valora por costo promedio ponderado (WAC).", en: "Inventory is valued using the weighted-average cost method (WAC)." };
}
export function pmPayroll(weekly: number, ot: number): PmLine {
  return { es: `Jornada estándar de ${weekly} horas semanales; las horas en exceso se pagan a ${ot}× la tarifa regular. Las deducciones y aportaciones patronales se remiten según el calendario de Hacienda.`,
    en: `Standard workweek of ${weekly} hours; hours in excess are paid at ${ot}× the regular rate. Withholdings and employer contributions are remitted per the Treasury calendar.` };
}
