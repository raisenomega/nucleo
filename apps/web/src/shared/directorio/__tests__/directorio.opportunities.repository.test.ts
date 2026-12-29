import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { createOpportunity, listTenantOpportunities } from "@shared/directorio/directorio.opportunities.repository";

const input = { category: "contador", serviceType: "Cierre fiscal", detail: "Necesito cierre 2025", urgency: "normal" };

describe("directorio.opportunities.repository: bolsa inversa lado tenant (DIR-6a)", () => {
  it("createOpportunity llama create_opportunity con los args y devuelve null si ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await createOpportunity(input)).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("create_opportunity", {
      _category: "contador", _service_type: "Cierre fiscal", _detail: "Necesito cierre 2025", _urgency: "normal",
    });
  });

  it("createOpportunity devuelve el código cuando la RPC no responde ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "bad_category", error: null });
    expect(await createOpportunity(input)).toBe("bad_category");
  });

  it("createOpportunity devuelve el mensaje de error de la RPC", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "forbidden" } });
    expect(await createOpportunity(input)).toBe("forbidden");
  });

  it("listTenantOpportunities mapea snake→camel y normaliza el conteo", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "o1", category: "contador", service_type: "Cierre", detail: "x", urgency: "alta", status: "new", created_at: "2026-12-29T00:00:00Z", proposals_count: 2 }], error: null });
    const rows = await listTenantOpportunities();
    expect(h.rpc).toHaveBeenCalledWith("tenant_list_opportunities");
    expect(rows[0]).toEqual({ id: "o1", category: "contador", serviceType: "Cierre", detail: "x", urgency: "alta", status: "new", createdAt: "2026-12-29T00:00:00Z", proposalsCount: 2 });
  });

  it("listTenantOpportunities tolera data null (conteo 0) y lanza en error", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: null });
    expect(await listTenantOpportunities()).toEqual([]);
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "boom" } });
    await expect(listTenantOpportunities()).rejects.toThrow("boom");
  });
});
