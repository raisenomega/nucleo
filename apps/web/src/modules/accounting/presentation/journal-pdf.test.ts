import { describe, it, expect } from "vitest";
import { buildJournalEntriesBody, buildTrialBalanceBody } from "./journal-pdf";
import type { JournalEntry, AccountBalance } from "../domain/journal-entry.types";

const e = (over: Partial<JournalEntry>): JournalEntry => ({
  id: "1", entryNumber: "A-1", entryDate: "2026-11-01", description: "Venta", entryType: "auto",
  sourceType: "income", sourceId: null, status: "posted", periodYear: 2026, periodMonth: 11,
  isClosingEntry: false, lines: [], totalDebit: 100, totalCredit: 100, voidReason: null,
  postedAt: null, createdAt: "2026-11-01", ...over,
});
const tb: AccountBalance[] = [
  { accountId: "1", accountCode: "1100", accountName: "Caja", accountType: "asset", normalBalance: "debit", totalDebit: 100, totalCredit: 0, balance: 100 },
];

describe("journal-pdf", () => {
  it("buildJournalEntriesBody: KPIs y fila con estado traducido", () => {
    const body = buildJournalEntriesBody([e({})], "Libro mayor", "11/2026");
    expect(body.kpis[0]).toEqual({ label: "Asientos", value: 1 });
    expect(body.kpis[1]?.value).toBe("$100.00");
    expect(body.tables[0]?.rows[0]).toEqual(["A-1", "2026-11-01", "Venta", "Registrado", "$100.00", "$100.00"]);
  });

  it("buildTrialBalanceBody: cuentas con débito/crédito/saldo", () => {
    const body = buildTrialBalanceBody(tb, "Balance de comprobación", "11/2026");
    expect(body.kpis[0]).toEqual({ label: "Cuentas", value: 1 });
    expect(body.tables[0]?.rows[0]).toEqual(["1100", "Caja", "$100.00", "$0.00", "$100.00"]);
    expect(body.tables[0]?.totals).toHaveLength(2);
  });
});
