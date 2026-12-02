import { supabaseIncomeRepository } from "@finance/infrastructure/supabase-income.repository";
import { incomeReceiptDoc } from "@finance/presentation/pdf/finance-pdf-docs";
import type { Income } from "@finance/domain/income.types";
import type { NucleoDocSource } from "./nucleo-doc.types";

const name = (i: Income) => i.clientReference || i.categoryLabel || i.description || i.date;

// Fuente adjuntable: Recibo (comprobante de ingreso). Lista los ingresos vigentes (no anulados) y
// arma el recibo al vuelo (reusa incomeReceiptDoc del BC finance).
export const receiptDocSource: NucleoDocSource = {
  key: "receipt",
  label: (es) => (es ? "Recibo" : "Receipt"),
  dept: (es) => (es ? "Recibos" : "Receipts"),
  async list() {
    const r = await supabaseIncomeRepository.list();
    if (!r.ok) return [];
    return r.value.filter((i) => !i.deletedAt).map((i) => ({ id: i.id, label: name(i), amount: i.amount, date: i.date }));
  },
  async build(id, brand, t) {
    const r = await supabaseIncomeRepository.list();
    if (!r.ok) return null;
    const i = r.value.find((x) => x.id === id);
    if (!i) return null;
    return { element: await incomeReceiptDoc(i, brand, t), filename: `recibo-${i.clientReference || i.id.slice(0, 8)}.pdf` };
  },
};
