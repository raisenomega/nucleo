import type { ReportBody } from "@shared/pdf/ReportPdf";
import type { VendorBill, BillStatus } from "@accounting/domain/vendor-bill.types";
import { buildApAging, agingTotals } from "@accounting/domain/build-ap-aging";

// Body-builders (puros) de Cuentas por Pagar → ReportBody: lista de facturas y envejecimiento (AP aging).
const $ = (n: number) => `$${n.toFixed(2)}`;
const STATUS: Record<BillStatus, string> = {
  draft: "Borrador", pending: "Pendiente", approved: "Aprobada", partially_paid: "Pago parcial",
  paid: "Pagada", voided: "Anulada", disputed: "En disputa",
};

export function buildVendorBillsBody(bills: readonly VendorBill[], title: string): ReportBody {
  const saldo = bills.reduce((s, b) => s + b.balance, 0);
  const bruto = bills.reduce((s, b) => s + b.total, 0);
  return {
    title,
    kpis: [
      { label: "Facturas", value: bills.length },
      { label: "Total", value: $(bruto) },
      { label: "Saldo pendiente", value: $(saldo) },
    ],
    tables: [{
      title: "Facturas de proveedor",
      headers: ["Proveedor", "Factura", "Vence", "Estado", "Total", "Saldo"],
      rows: bills.map((b) => [b.supplierName, b.billNumber, b.dueDate, STATUS[b.status], $(b.total), $(b.balance)]),
      totals: [{ label: "Saldo pendiente", value: $(saldo) }],
    }],
  };
}

export function buildApAgingBody(bills: readonly VendorBill[], title: string): ReportBody {
  const rows = buildApAging(bills);
  const tot = agingTotals(rows);
  return {
    title,
    kpis: [
      { label: "Por pagar", value: $(tot.total) },
      { label: "Vencido +90", value: $(tot.b90_plus) },
      { label: "Proveedores", value: rows.length },
    ],
    tables: [{
      title: "Envejecimiento de cuentas por pagar",
      headers: ["Proveedor", "Corriente", "1-30", "31-60", "61-90", "+90", "Total"],
      rows: rows.map((r) => [r.supplierName, $(r.current), $(r.b1_30), $(r.b31_60), $(r.b61_90), $(r.b90_plus), $(r.total)]),
      totals: [{ label: "Total", value: $(tot.total) }],
    }],
  };
}
