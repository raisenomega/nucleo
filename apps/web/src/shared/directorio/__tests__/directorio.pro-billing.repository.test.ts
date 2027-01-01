import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { createQuoteFromProposal, saveProQuote, listProQuotes, getProposalQuote, respondQuote, createInvoiceFromDeal, listProInvoices } from "@shared/directorio/directorio.pro-billing.repository";
const IT = { description: "L1", quantity: 1, unitPrice: 850, taxPct: 0, discountPct: 0, lineTotal: 850 };
const ROW = { id: "q1", quote_number: "COT-0001", client_name: "Negocio X", client_phone: "787", client_email: "a@b.co", client_address: "Calle 1", service_type: "Cierre fiscal", scope: "Alcance", items: [IT], subtotal: 850, tax_total: 0, total: 850, notes: "N", terms: "T", valid_until: "2027-01-10", status: "sent", created_at: "2026-12-31T00:00:00Z", pro_name: "Pro X", style_primary: "col-a", style_accent: "col-b", style_logo: "https://cdn/x.png" };
const MAPPED = { id: "q1", quoteNumber: "COT-0001", clientName: "Negocio X", clientPhone: "787", clientEmail: "a@b.co", clientAddress: "Calle 1", serviceType: "Cierre fiscal", scope: "Alcance", items: [IT], subtotal: 850, taxTotal: 0, total: 850, notes: "N", terms: "T", validUntil: "2027-01-10", status: "sent", createdAt: "2026-12-31T00:00:00Z", proName: "Pro X", stylePrimary: "col-a", styleAccent: "col-b", styleLogo: "https://cdn/x.png", viewedAt: null };
const INV_ROW = { id: "f1", invoice_number: "FAC-0001", client_name: "Negocio X", service_type: "Cierre fiscal", scope: "Alcance", total: 850, status: "draft", created_at: "2026-12-31T00:00:00Z" };
const INV_MAPPED = { id: "f1", invoiceNumber: "FAC-0001", clientName: "Negocio X", serviceType: "Cierre fiscal", scope: "Alcance", total: 850, status: "draft", createdAt: "2026-12-31T00:00:00Z" };

describe("directorio.pro-billing.repository: cotización en la propuesta (DIR-4f·R2)", () => {
  it("createQuoteFromProposal llama pro_create_quote_from_proposal; null si OK, mensaje si error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await createQuoteFromProposal("p1")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_create_quote_from_proposal", { _proposal_id: "p1" });
    h.rpc.mockResolvedValueOnce({ error: { message: "not_your_proposal" } });
    expect(await createQuoteFromProposal("p1")).toBe("not_your_proposal");
  });

  it("saveProQuote (R4a) llama pro_save_quote con payload+status; null si OK, mensaje si error", async () => {
    const input = { clientName: "Negocio X", clientPhone: "", clientEmail: "", clientAddress: "", scope: "", items: [], subtotal: 0, taxTotal: 0, total: 850, notes: "", terms: "", validUntil: null };
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await saveProQuote("p1", input, "draft")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_save_quote", { _proposal_id: "p1", _payload: input, _status: "draft" });
    h.rpc.mockResolvedValueOnce({ error: { message: "quote_locked" } });
    expect(await saveProQuote("p1", input, "sent")).toBe("quote_locked");
  });
  it("listProQuotes mapea snake→camel y tolera data null", async () => {
    h.rpc.mockResolvedValueOnce({ data: [ROW] });
    expect((await listProQuotes())[0]).toEqual(MAPPED);
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listProQuotes()).toEqual([]);
  });

  it("getProposalQuote devuelve la cotización mapeada o null si no hay", async () => {
    h.rpc.mockResolvedValueOnce({ data: [ROW] });
    expect(await getProposalQuote("p1")).toEqual(MAPPED);
    expect(h.rpc).toHaveBeenCalledWith("tenant_get_proposal_quote", { _proposal_id: "p1" });
    h.rpc.mockResolvedValueOnce({ data: [] });
    expect(await getProposalQuote("p1")).toBeNull();
  });

  it("respondQuote (aceptar/rechazar) llama respond_quote; null si OK, mensaje si error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await respondQuote("q1", true)).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("respond_quote", { _quote_id: "q1", _accept: true });
    h.rpc.mockResolvedValueOnce({ error: { message: "request_not_open" } });
    expect(await respondQuote("q1", false)).toBe("request_not_open");
  });

  it("listProQuotes lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "denegado" } });
    await expect(listProQuotes()).rejects.toThrow("denegado");
  });
});

describe("directorio.pro-billing.repository: factura desde el deal (DIR-4f·R3)", () => {
  it("createInvoiceFromDeal llama pro_create_invoice_from_deal; null si OK, mensaje si error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await createInvoiceFromDeal("d1")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_create_invoice_from_deal", { _deal_id: "d1" });
    h.rpc.mockResolvedValueOnce({ error: { message: "not_your_deal" } });
    expect(await createInvoiceFromDeal("d1")).toBe("not_your_deal");
  });
  it("listProInvoices mapea snake→camel, tolera data null y lanza si hay error", async () => {
    h.rpc.mockResolvedValueOnce({ data: [INV_ROW] });
    expect((await listProInvoices())[0]).toEqual(INV_MAPPED);
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listProInvoices()).toEqual([]);
    h.rpc.mockResolvedValueOnce({ error: { message: "denegado" } });
    await expect(listProInvoices()).rejects.toThrow("denegado");
  });
});
