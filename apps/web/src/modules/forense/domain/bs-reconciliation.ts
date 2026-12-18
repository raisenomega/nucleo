// FF-11a.2 · Dominio puro de la Conciliacion de Balance Sheet (doc #6). Une las cuentas del balance
// (get_balance_sheet) con las partidas abiertas (open_items_register) por account_code. Sin IA, sin infra.
export type OpenItem = {
  id: string; account_code: string; account_name: string | null; item_description: string;
  amount: number; status: string; opened_date: string; expected_resolution_date: string | null;
  resolution_notes: string | null; resolved_date: string | null; age_days: number;
};
export type BsAccount = { code: string; name: string; balance: number };
export type BsGroups = Partial<Record<SectionKey, BsAccount[]>>;
export type SectionKey = "assetsCurrent" | "assetsNonCurrent" | "liabCurrent" | "liabLongTerm" | "equity";
export type ReconLine = {
  code: string; name: string; section: SectionKey; bookBalance: number;
  openItems: OpenItem[]; openTotal: number; adjusted: number; reconciled: boolean;
};

export const SECTION_KEYS: SectionKey[] = ["assetsCurrent", "assetsNonCurrent", "liabCurrent", "liabLongTerm", "equity"];
const UNRESOLVED = new Set(["open", "in_progress", "escalated"]);

// openTotal = suma de partidas NO resueltas de esa cuenta; adjusted = saldo en libros menos ese neto;
// reconciled = sin partidas abiertas. Una linea por cuenta del balance, en el orden de las secciones.
export function buildReconciliation(bs: BsGroups, items: OpenItem[]): ReconLine[] {
  const open = items.filter((i) => UNRESOLVED.has(i.status));
  const lines: ReconLine[] = [];
  for (const section of SECTION_KEYS) {
    for (const a of bs[section] ?? []) {
      const openItems = open.filter((i) => i.account_code === a.code);
      const openTotal = openItems.reduce((s, i) => s + i.amount, 0);
      lines.push({
        code: a.code, name: a.name, section, bookBalance: a.balance,
        openItems, openTotal, adjusted: a.balance - openTotal, reconciled: openItems.length === 0,
      });
    }
  }
  return lines;
}
