import { FORM_480_2_LINES, type Line480 } from "@forense/domain/form-480-2";

export interface IncomeSummary {
  totalRevenue: number; totalCogs: number; grossProfit: number;
  totalOpex: number; totalNonOp: number; netIncome: number;
}
export interface IncomeAcct { code: string; name: string; amount: number }
export interface IncomeStmt { opex?: IncomeAcct[]; summary: IncomeSummary }
export interface PkgDeduction { source_account?: string | null; statute_citation?: string | null }

export interface FilledLine { id: string; label: string; amount: number | null; citation: string | null; note?: string }
export interface DeductionRow { code: string; name: string; amount: number; citation: string | null }
export interface Cedula480 {
  form_code: "480.2"; fiscal_year: number;
  lines: FilledLine[]; deduction_schedule: DeductionRow[]; basis: string; disclaimer: string;
}

const amountByKind = (s: IncomeSummary): Record<string, number | null> => ({
  revenue: s.totalRevenue, cogs: s.totalCogs, gross: s.grossProfit,
  opex: s.totalOpex, nonop: s.totalNonOp, net: s.netIncome, tax: null,
});

// Extrae el código de cuenta (prefijo numérico) de "6600 Mantenimiento (nov-2026)".
function acctCode(src: string | null | undefined): string | null {
  const m = (src ?? "").match(/^\s*(\d+)/);
  return m?.[1] ?? null;
}

// Mapa cuenta→cita de las deducciones del paquete (la cita es por estatuto: igual todo el año).
function citationsByAccount(deductions: PkgDeduction[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const d of deductions) {
    const c = acctCode(d.source_account);
    if (c && d.statute_citation && !out[c]) out[c] = d.statute_citation;
  }
  return out;
}

// Llenador DETERMINISTA del 480.2 (cédula de traspaso). Sin IA: coloca las cifras ANUALES reales del GL
// en las partes de la planilla y arma el anejo de deducciones (cada cuenta opex del año con su cita del
// paquete). La tasa NO se calcula (en flujo) → línea "contribucion" sin monto, con nota al CPA. Todas las
// cifras del año fiscal; procedencia = libros reales + paquete forense. El motor NO se re-abre.
export function buildCedula480_2(income: IncomeStmt, deductions: PkgDeduction[], year: number): Cedula480 {
  const amt = amountByKind(income.summary);
  const cites = citationsByAccount(deductions);
  const lines: FilledLine[] = FORM_480_2_LINES.map((l: Line480) => ({
    id: l.id, label: l.label, amount: amt[l.kind] ?? null, citation: l.citation,
    ...(l.kind === "tax" ? { note: "El CPA aplica la tasa vigente (normal + sobretax, Código 2011 según enmendado)." } : {}),
  }));
  const deduction_schedule: DeductionRow[] = (income.opex ?? []).map((a) => ({
    code: a.code, name: a.name, amount: a.amount, citation: cites[a.code] ?? null,
  }));
  return {
    form_code: "480.2", fiscal_year: year, lines, deduction_schedule,
    basis: "Calculado de tus libros reales (GL contabilizado) y del paquete forense del año.",
    disclaimer: "BORRADOR — transcribir a la Planilla 480.2 y radicar con tu CPA certificado.",
  };
}
