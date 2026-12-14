import { classify480_2, type Section } from "@forense/domain/form-480-2-map";
import { buildHeader480, type BizProfile, type CedulaHeader } from "@forense/domain/form-480-2-header";

export interface IncomeSummary {
  totalRevenue: number; totalCogs: number; grossProfit: number;
  totalOpex: number; totalNonOp: number; netIncome: number;
}
export interface IncomeAcct { code: string; name: string; amount: number }
export interface IncomeStmt {
  revenue?: IncomeAcct[]; cogs?: IncomeAcct[]; opex?: IncomeAcct[]; nonop?: IncomeAcct[]; summary: IncomeSummary;
}
export interface PkgDeduction { source_account?: string | null; statute_citation?: string | null }
export interface OfficialLine {
  parte: string; block: string | null; line_no: string; label: string; requires_aup: boolean; requires_informativa: boolean;
}
export interface CedulaLine extends OfficialLine { amount: number; accounts: string[]; citation: string | null }
export interface Cedula480 {
  form_code: "480.2"; fiscal_year: number; revision: string; header: CedulaHeader; lines: CedulaLine[];
  totals: { ingresos: number; costo_ventas: number; deducciones: number; ingreso_neto: number };
  basis: string; disclaimer: string; tax_note: string;
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const acctCode = (s?: string | null) => (s ?? "").match(/^\s*(\d+)/)?.[1] ?? null;

function citByAccount(ds: PkgDeduction[]): Record<string, string> {
  const o: Record<string, string> = {};
  for (const d of ds) { const c = acctCode(d.source_account); if (c && d.statute_citation && !o[c]) o[c] = d.statute_citation; }
  return o;
}

// Llenador DETERMINISTA detallado: clasifica cada cuenta del GL a su línea del 480.2 (2025), suma por línea,
// y la cruza con la estructura oficial de Gestión (etiqueta + flags AUP/informativa). Sin IA. La tasa la
// aplica el CPA (Parte IV sin monto → tax_note). Procedencia = libros reales + paquete. El motor NO se re-abre.
export function buildCedula480_2(
  income: IncomeStmt, deductions: PkgDeduction[], official: OfficialLine[], year: number, revision: string, profile: BizProfile = {},
): Cedula480 {
  const cites = citByAccount(deductions);
  const byKey = new Map(official.map((l, i) => [`${l.parte}:${l.line_no}`, { l, i }]));
  const acc = new Map<string, { amount: number; accounts: string[]; cite: string | null; ord: number }>();
  const feed = (list: IncomeAcct[] | undefined, sec: Section) => (list ?? []).forEach((a) => {
    const t = classify480_2(a.code, sec); const key = `${t.parte}:${t.line_no}`;
    const e = acc.get(key) ?? { amount: 0, accounts: [] as string[], cite: null as string | null, ord: byKey.get(key)?.i ?? 999 };
    e.amount += a.amount; e.accounts.push(`${a.code} ${a.name}`);
    const cit = cites[a.code]; if (!e.cite && cit) e.cite = cit;
    acc.set(key, e);
  });
  feed(income.revenue, "revenue"); feed(income.cogs, "cogs"); feed(income.opex, "opex"); feed(income.nonop, "nonop");
  const lines: CedulaLine[] = [...acc.entries()].sort((a, b) => a[1].ord - b[1].ord).map(([key, e]) => {
    const l = byKey.get(key)?.l; const [p, n] = key.split(":");
    return { parte: l?.parte ?? p!, block: l?.block ?? null, line_no: l?.line_no ?? n!, label: l?.label ?? "(línea)",
      amount: r2(e.amount), accounts: e.accounts, citation: e.cite,
      requires_aup: l?.requires_aup ?? false, requires_informativa: l?.requires_informativa ?? false };
  });
  const s = income.summary;
  return {
    form_code: "480.2", fiscal_year: year, revision, header: buildHeader480(profile, year), lines,
    totals: { ingresos: r2(s.totalRevenue), costo_ventas: r2(s.totalCogs), deducciones: r2(s.totalOpex + s.totalNonOp), ingreso_neto: r2(s.netIncome) },
    basis: "Calculado de tus libros reales (GL contabilizado) y del paquete forense del año, clasificado por línea del 480.2.",
    disclaimer: "BORRADOR — transcribir a la Planilla 480.2 y radicar con tu CPA certificado.",
    tax_note: "La contribución (Parte IV) la aplica el CPA con la tasa vigente (normal + sobretax, Código 2011 según enmendado; tasas en flujo).",
  };
}
