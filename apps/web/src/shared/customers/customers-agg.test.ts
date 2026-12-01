import { describe, it, expect } from "vitest";
import { aggregate } from "@shared/customers/customers-agg";
import type { CustomerBase, InvoiceLite } from "@shared/customers/customer-crm.repository";

// Autorregresión del reparto QuickBooks → métricas por cliente y su INVARIANTE contable:
//   Facturado (cobrado = income del GL) + Deuda (saldo abierto) = Total facturado.
// Blinda que "Facturado=cobrado" y "Deuda=saldo de facturas abiertas (sent/partially_paid/overdue)".
const cust = (id: string): CustomerBase => ({
  id, userId: "", fullName: id, email: "", phone: "", address: "", city: "", state: "", zipCode: "",
  contactPreference: "", notesForTeam: "", photoUrl: "", isActive: true, createdAt: "2026-01-01",
  source: "import", displayName: id, companyName: "", taxId: "", customerType: "business", creditLimit: 0,
  paymentTerms: "", segmentId: "", discountPct: 0, onHold: false, holdReason: "",
});
const inv = (customerId: string, total: number, balance: number, status: string): InvoiceLite =>
  ({ customerId, email: "", total, status, balance });

describe("customers-agg · reparto QuickBooks por cliente (autorregresión)", () => {
  it("caso real Freeman: Facturado=cobrado, Deuda=saldo abierto, Facturado+Deuda=Total", () => {
    const invoices: InvoiceLite[] = [
      inv("freeman", 54, 4, "partially_paid"), inv("freeman", 86.4, 0, "paid"),
      inv("freeman", 81, 81, "sent"), inv("freeman", 226.75, 0, "paid"),
      inv("freeman", 387, 0, "paid"), inv("freeman", 477.5, 477.5, "sent"),
    ];
    const { rows } = aggregate([cust("freeman")], [], [], invoices, { freeman: 750.15 }, Date.now());
    const r = rows[0]!;
    expect(r.totalBilled).toBe(750.15);                 // Facturado = cobrado (income)
    expect(r.debt).toBe(562.5);                         // Deuda = 4 + 81 + 477.5
    const totalInvoiced = invoices.reduce((s, i) => s + i.total, 0);
    expect(r.totalBilled + r.debt).toBeCloseTo(totalInvoiced, 2); // 750.15 + 562.5 = 1312.65
  });

  it("cliente pagado completo: Deuda 0 (Cool Cars)", () => {
    const { rows } = aggregate([cust("cool")], [], [], [inv("cool", 2369.52, 0, "paid")], { cool: 2369.52 }, Date.now());
    expect(rows[0]!.totalBilled).toBe(2369.52);
    expect(rows[0]!.debt).toBe(0);
  });

  it("cliente con deuda sin cobro: Facturado 0, Deuda = saldo (Paulsen)", () => {
    const { rows } = aggregate([cust("paulsen")], [], [], [inv("paulsen", 954.75, 954.75, "sent")], {}, Date.now());
    expect(rows[0]!.totalBilled).toBe(0);
    expect(rows[0]!.debt).toBe(954.75);
  });

  it("cliente sin transacciones: todo en 0 (honesto)", () => {
    const { rows } = aggregate([cust("vacio")], [], [], [], {}, Date.now());
    expect(rows[0]!.totalBilled).toBe(0);
    expect(rows[0]!.debt).toBe(0);
  });

  it("factura en borrador NO cuenta como deuda", () => {
    const { rows } = aggregate([cust("d")], [], [], [inv("d", 500, 500, "draft")], {}, Date.now());
    expect(rows[0]!.debt).toBe(0);
  });
});
