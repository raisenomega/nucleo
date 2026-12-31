import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { createQuoteFromDeal, listProQuotes } from "@shared/directorio/directorio.pro-billing.repository";

describe("directorio.pro-billing.repository: motor de cotización del pro (DIR-4f·R1)", () => {
  it("createQuoteFromDeal llama pro_create_quote_from_deal con el id; null si OK", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    const err = await createQuoteFromDeal("d1");
    expect(h.rpc).toHaveBeenCalledWith("pro_create_quote_from_deal", { _deal_id: "d1" });
    expect(err).toBeNull();
  });

  it("createQuoteFromDeal devuelve el mensaje de error de la RPC", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "not_your_deal" } });
    expect(await createQuoteFromDeal("d1")).toBe("not_your_deal");
  });

  it("listProQuotes llama pro_list_quotes y mapea snake→camel", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "q1", quote_number: "COT-0001", client_name: "Negocio X", service_type: "Cierre fiscal", total: 850, status: "draft", created_at: "2026-12-31T00:00:00Z" }] });
    const rows = await listProQuotes();
    expect(h.rpc).toHaveBeenCalledWith("pro_list_quotes");
    expect(rows[0]).toEqual({ id: "q1", quoteNumber: "COT-0001", clientName: "Negocio X", serviceType: "Cierre fiscal", total: 850, status: "draft", createdAt: "2026-12-31T00:00:00Z" });
  });

  it("listProQuotes tolera data null (→[]) y total null", async () => {
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listProQuotes()).toEqual([]);
    h.rpc.mockResolvedValueOnce({ data: [{ id: "q2", quote_number: "COT-0002", client_name: "Y", service_type: "Z", total: null, status: "sent", created_at: "2026-12-31T00:00:00Z" }] });
    const rows = await listProQuotes();
    expect(rows[0]?.total).toBeNull();
  });

  it("listProQuotes lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "denegado" } });
    await expect(listProQuotes()).rejects.toThrow("denegado");
  });
});
