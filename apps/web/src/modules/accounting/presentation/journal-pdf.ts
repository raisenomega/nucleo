import type { ReportBody } from "@shared/pdf/ReportPdf";
import type { JournalEntry, AccountBalance, EntryStatus } from "@accounting/domain/journal-entry.types";

// Body-builders (puros) del Libro Mayor → ReportBody: asientos del período y balance de comprobación.
const $ = (n: number) => `$${n.toFixed(2)}`;
const ST: Record<EntryStatus, string> = { draft: "Borrador", posted: "Registrado", voided: "Anulado" };

export function buildJournalEntriesBody(entries: readonly JournalEntry[], title: string, period: string): ReportBody {
  const deb = entries.reduce((s, e) => s + e.totalDebit, 0);
  const cre = entries.reduce((s, e) => s + e.totalCredit, 0);
  return {
    title, date_from: period,
    kpis: [
      { label: "Asientos", value: entries.length },
      { label: "Débito", value: $(deb) },
      { label: "Crédito", value: $(cre) },
    ],
    tables: [{
      title: "Asientos del período",
      headers: ["Número", "Fecha", "Descripción", "Estado", "Débito", "Crédito"],
      rows: entries.map((e) => [e.entryNumber, e.entryDate, e.description, ST[e.status], $(e.totalDebit), $(e.totalCredit)]),
      totals: [{ label: "Débito", value: $(deb) }, { label: "Crédito", value: $(cre) }],
    }],
  };
}

export function buildTrialBalanceBody(rows: readonly AccountBalance[], title: string, period: string): ReportBody {
  const deb = rows.reduce((s, r) => s + r.totalDebit, 0);
  const cre = rows.reduce((s, r) => s + r.totalCredit, 0);
  return {
    title, date_from: period,
    kpis: [
      { label: "Cuentas", value: rows.length },
      { label: "Total débito", value: $(deb) },
      { label: "Total crédito", value: $(cre) },
    ],
    tables: [{
      title: "Balance de comprobación",
      headers: ["Código", "Cuenta", "Débito", "Crédito", "Saldo"],
      rows: rows.map((r) => [r.accountCode, r.accountName, $(r.totalDebit), $(r.totalCredit), $(r.balance)]),
      totals: [{ label: "Débito", value: $(deb) }, { label: "Crédito", value: $(cre) }],
    }],
  };
}
