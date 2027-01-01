import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { getProProposalQuote, getProDealIdForProposal } from "@shared/directorio/directorio.pro-quote-get";

const ROW = { id: "q1", quote_number: "COT-0001", client_name: "Negocio X", client_phone: "787", client_email: "a@b.co", client_address: "Calle 1", service_type: "Cierre fiscal", scope: "Alcance", items: [], subtotal: 850, tax_total: 0, total: 850, notes: "N", terms: "T", valid_until: "2027-01-10", status: "sent", created_at: "2026-12-31T00:00:00Z", pro_name: "Pro X", style_primary: "col-a", style_accent: "col-b", style_logo: "https://cdn/x.png", viewed_at: "2027-01-01T00:00:00Z" };

describe("directorio.pro-quote-get: getter pro-scoped del chip (R6a)", () => {
  it("llama pro_get_proposal_quote; mapea viewed_at→viewedAt; null si no hay", async () => {
    h.rpc.mockResolvedValueOnce({ data: [ROW] });
    const q = await getProProposalQuote("p1");
    expect(h.rpc).toHaveBeenCalledWith("pro_get_proposal_quote", { _proposal_id: "p1" });
    expect(q?.status).toBe("sent");
    expect(q?.viewedAt).toBe("2027-01-01T00:00:00Z");
    h.rpc.mockResolvedValueOnce({ data: [] });
    expect(await getProProposalQuote("p1")).toBeNull();
  });
  it("lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "denegado" } });
    await expect(getProProposalQuote("p1")).rejects.toThrow("denegado");
  });

  it("getProDealIdForProposal (R6b) llama pro_get_deal_id_for_proposal; devuelve uuid o null", async () => {
    h.rpc.mockResolvedValueOnce({ data: "d1" });
    expect(await getProDealIdForProposal("p1")).toBe("d1");
    expect(h.rpc).toHaveBeenCalledWith("pro_get_deal_id_for_proposal", { _proposal_id: "p1" });
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await getProDealIdForProposal("p1")).toBeNull();
  });
});
