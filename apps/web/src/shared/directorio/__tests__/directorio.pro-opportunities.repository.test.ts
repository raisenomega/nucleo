import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listProOpportunities, applyToOpportunity } from "@shared/directorio/directorio.pro-opportunities.repository";

const proposal = { requestId: "o1", scope: "Hago el cierre completo", priceAmount: 850, priceNote: "fija", estimatedDays: 5 };

describe("directorio.pro-opportunities.repository: bolsa inversa lado pro (DIR-6b)", () => {
  it("listProOpportunities llama pro_list_opportunities y mapea snake→camel", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "o1", category: "contador", service_type: "Cierre", detail: "x", contact_phone: null, urgency: "alta", status: "new", created_at: "2026-12-29T00:00:00Z" }], error: null });
    const rows = await listProOpportunities();
    expect(h.rpc).toHaveBeenCalledWith("pro_list_opportunities");
    expect(rows[0]).toEqual({ id: "o1", category: "contador", serviceType: "Cierre", detail: "x", contactPhone: "", urgency: "alta", status: "new", createdAt: "2026-12-29T00:00:00Z" });
  });

  it("listProOpportunities tolera data null y lanza en error", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: null });
    expect(await listProOpportunities()).toEqual([]);
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "boom" } });
    await expect(listProOpportunities()).rejects.toThrow("boom");
  });

  it("applyToOpportunity llama apply_to_opportunity con los args y devuelve null si ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await applyToOpportunity(proposal)).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("apply_to_opportunity", {
      _request_id: "o1", _scope: "Hago el cierre completo", _price_amount: 850, _price_note: "fija", _estimated_days: 5,
    });
  });

  it("applyToOpportunity propaga codigos (already_applied / not_available)", async () => {
    h.rpc.mockResolvedValueOnce({ data: "already_applied", error: null });
    expect(await applyToOpportunity(proposal)).toBe("already_applied");
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "forbidden" } });
    expect(await applyToOpportunity(proposal)).toBe("forbidden");
  });
});
