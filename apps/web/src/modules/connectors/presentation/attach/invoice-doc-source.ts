import { supabaseInvoiceRepository } from "@billing/infrastructure/supabase-invoice.repository";
import { listPayments } from "@billing/infrastructure/invoice-payments.repository";
import { invoiceDoc } from "@billing/presentation/pdf/invoice-pdf";
import type { Invoice, InvoiceStatus } from "@billing/domain/invoice.types";
import type { NucleoDocSource } from "./nucleo-doc.types";

const name = (i: Invoice) => `${i.invoiceNumber ?? i.id.slice(0, 8)} · ${i.clientName}`;

// Fuente adjuntable: Factura. Lista las facturas y arma su PDF (status/paid/balance en vivo
// desde los pagos, igual que InvoiceDetail).
export const invoiceDocSource: NucleoDocSource = {
  key: "invoice",
  label: (es) => (es ? "Factura" : "Invoice"),
  dept: (es) => (es ? "Facturación" : "Billing"),
  async list() {
    return (await supabaseInvoiceRepository.list()).map((i) => ({ id: i.id, label: name(i), amount: i.total, date: i.createdAt }));
  },
  async build(id, brand, t) {
    const inv = (await supabaseInvoiceRepository.list()).find((i) => i.id === id);
    if (!inv) return null;
    const paid = (await listPayments(id)).reduce((s, p) => s + p.amount, 0);
    const balance = Math.round((inv.total - paid) * 100) / 100;
    const st: InvoiceStatus = inv.status === "cancelled" ? "cancelled" : balance <= 0.01 ? "paid" : paid > 0.01 ? "partially_paid" : inv.status;
    return { element: await invoiceDoc(inv, st, paid, balance, brand, t), filename: `${inv.invoiceNumber ?? "factura"}.pdf` };
  },
};
