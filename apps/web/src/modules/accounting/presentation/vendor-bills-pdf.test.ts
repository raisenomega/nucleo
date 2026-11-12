import { describe, it, expect } from "vitest";
import { buildVendorBillsBody, buildApAgingBody } from "./vendor-bills-pdf";
import type { VendorBill } from "../domain/vendor-bill.types";

const mk = (over: Partial<VendorBill>): VendorBill => ({
  id: "1", tenantId: "t", supplierId: "s1", supplierName: "Prov A", billNumber: "F-1", internalNumber: "INT-1",
  billDate: "2026-10-01", dueDate: "2026-11-01", status: "pending", subtotal: 100, taxAmount: 0, total: 100,
  amountPaid: 0, balance: 100, purchaseOrderId: null, poNumber: null, notes: null, approvedAt: null,
  approvedByName: null, lines: [], payments: [], createdAt: "2026-10-01", daysOverdue: 0, ...over,
});
const bills: VendorBill[] = [
  mk({ id: "1", supplierId: "s1", supplierName: "Prov A", total: 100, balance: 100, status: "pending", daysOverdue: 0 }),
  mk({ id: "2", supplierId: "s2", supplierName: "Prov B", total: 200, balance: 50, status: "partially_paid", daysOverdue: 45 }),
];

describe("vendor-bills-pdf", () => {
  it("buildVendorBillsBody: KPIs y fila con estado traducido", () => {
    const body = buildVendorBillsBody(bills, "Facturas");
    expect(body.kpis[0]).toEqual({ label: "Facturas", value: 2 });
    expect(body.kpis[1]?.value).toBe("$300.00");
    expect(body.kpis[2]?.value).toBe("$150.00");
    expect(body.tables[0]?.rows[0]).toEqual(["Prov A", "F-1", "2026-11-01", "Pendiente", "$100.00", "$100.00"]);
  });

  it("buildApAgingBody: buckets por antigüedad + totales", () => {
    const body = buildApAgingBody(bills, "Aging");
    expect(body.kpis[0]).toEqual({ label: "Por pagar", value: "$150.00" });
    expect(body.tables[0]?.rows[0]).toEqual(["Prov A", "$100.00", "$0.00", "$0.00", "$0.00", "$0.00", "$100.00"]);
    expect(body.tables[0]?.totals?.[0]).toEqual({ label: "Total", value: "$150.00" });
  });
});
