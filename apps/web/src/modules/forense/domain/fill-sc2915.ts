import { buildHeader480, type BizProfile, type CedulaHeader } from "@forense/domain/form-480-2-header";
import { classifySC2915 } from "@forense/domain/form-sc2915-map";
import type { IncomeStmt, OfficialLine } from "@forense/domain/fill-480-2";

const MESES = ["", "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const RATE_STATE = 0.105, RATE_MUNI = 0.01;

export interface IvuObligation { amount: number; citation?: string | null; method?: string | null; due_date?: string | null }
export interface IvuLine extends OfficialLine { amount: number; accounts: string[] }
export interface CedulaIVU {
  form_code: "SC 2915"; period_month: string; revision: string; header: CedulaHeader; lines: IvuLine[];
  totals: { ventas_totales: number; base_10_5: number; contrib_estatal: number; contrib_municipal: number; contrib_total: number };
  estimate: IvuObligation | null; basis: string; disclaimer: string; note: string;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

// Llenador DETERMINISTA del SC 2915 (IVU mensual). Sin IA. Clasifica las ventas del mes (GL) a sus líneas,
// computa la contribución 10.5% estatal + 1% municipal, y adjunta la estimación del Equipo Forense (obligations[]).
export function buildCedulaIVU(
  income: IncomeStmt, obligation: IvuObligation | null, official: OfficialLine[], periodMonth: string, revision: string, profile: BizProfile = {},
): CedulaIVU {
  const year = Number(periodMonth.slice(0, 4)), mo = Number(periodMonth.slice(5, 7));
  const amt = new Map<string, { amount: number; accounts: string[] }>();
  const add = (line: string, v: number, label: string) => {
    const e = amt.get(line) ?? { amount: 0, accounts: [] as string[] };
    e.amount += v; if (label) e.accounts.push(label); amt.set(line, e);
  };
  (income.revenue ?? []).forEach((a) => add(classifySC2915(a.code, a.name), a.amount, `${a.code} ${a.name}`));
  const v2d = r2([...amt.entries()].filter(([k]) => k.startsWith("2(")).reduce((s, [, e]) => s + e.amount, 0));
  const c10c = r2(v2d * RATE_STATE), c14 = r2(v2d * RATE_MUNI), c15 = r2(c10c + c14);
  const set = (line: string, v: number) => amt.set(line, { amount: v, accounts: amt.get(line)?.accounts ?? [] });
  set("2(d)", v2d); set("7(a)", v2d); set("10(c)", c10c); set("10(g)", c10c); set("14(d)", c14); set("14(e)", c14); set("15(a)", c15); set("15(d)", c15);
  const byNo = new Map(official.map((l) => [l.line_no, l])), ord = new Map(official.map((l, i) => [l.line_no, i]));
  const lines: IvuLine[] = [...amt.entries()].map(([line_no, e]) => {
    const l = byNo.get(line_no);
    return { parte: l?.parte ?? "", block: l?.block ?? null, line_no, label: l?.label ?? "(línea)",
      requires_aup: l?.requires_aup ?? false, requires_informativa: l?.requires_informativa ?? false, amount: r2(e.amount), accounts: e.accounts };
  }).sort((a, b) => (ord.get(a.line_no) ?? 999) - (ord.get(b.line_no) ?? 999));
  return {
    form_code: "SC 2915", period_month: periodMonth, revision, header: buildHeader480(profile, year, `Período ${MESES[mo]} ${year}`), lines,
    totals: { ventas_totales: v2d, base_10_5: v2d, contrib_estatal: c10c, contrib_municipal: c14, contrib_total: c15 },
    estimate: obligation,
    basis: "Calculado de tus ventas reales del mes (GL contabilizado), clasificadas a las líneas del SC 2915; la contribución usa 10.5% estatal + 1% municipal.",
    note: "Esta cédula traslada tus ventas del mes como tributables a 10.5%. El desglose por tasa (6% alimentos / 4% servicios B2B / exentas), importaciones, autoconsumo y el detalle por municipio (Anejos) los clasifica tu CPA/POS; la estimación del Equipo Forense puede diferir si aplica otra tasa o exención.",
    disclaimer: "BORRADOR — transcribir al Modelo SC 2915 y radicar vía SURI con tu CPA.",
  };
}
