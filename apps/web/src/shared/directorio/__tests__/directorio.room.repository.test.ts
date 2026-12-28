import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listMyDeals, getDeal } from "@shared/directorio/directorio.room.repository";

describe("directorio.room.repository: sala de trabajo (DIR-4b)", () => {
  it("listMyDeals llama list_my_deals y mapea snake→camel", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "d1", stage: "awarded", agreed_price: 850, awarded_at: "2026-12-28T00:00:00Z", service_type: "Cierre fiscal", professional_name: "Ana", professional_slug: "ana-cpa", tenant_name: "Mi Negocio" }] });
    const rows = await listMyDeals();
    expect(h.rpc).toHaveBeenCalledWith("list_my_deals");
    expect(rows[0]).toEqual({ id: "d1", stage: "awarded", agreedPrice: 850, awardedAt: "2026-12-28T00:00:00Z", serviceType: "Cierre fiscal", professionalName: "Ana", professionalSlug: "ana-cpa", tenantName: "Mi Negocio" });
  });

  it("listMyDeals tolera data null", async () => {
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listMyDeals()).toEqual([]);
  });

  it("listMyDeals lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "denegado" } });
    await expect(listMyDeals()).rejects.toThrow("denegado");
  });

  it("getDeal llama get_deal con el id y mapea el detalle; price_note null→''", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "d1", stage: "in_progress", agreed_price: 850, awarded_at: "2026-12-28T00:00:00Z", service_type: "Cierre fiscal", professional_name: "Ana", professional_slug: "ana-cpa", tenant_name: "Mi Negocio", completed_at: null, grants_gl_access: false, detail: "Necesito cierre", category: "cpa", scope: "Alcance completo", price_note: null, estimated_days: 5 }] });
    const deal = await getDeal("d1");
    expect(h.rpc).toHaveBeenCalledWith("get_deal", { _deal_id: "d1" });
    expect(deal).toEqual({ id: "d1", stage: "in_progress", agreedPrice: 850, awardedAt: "2026-12-28T00:00:00Z", serviceType: "Cierre fiscal", professionalName: "Ana", professionalSlug: "ana-cpa", tenantName: "Mi Negocio", completedAt: null, grantsGlAccess: false, detail: "Necesito cierre", category: "cpa", scope: "Alcance completo", priceNote: "", estimatedDays: 5 });
  });

  it("getDeal devuelve null si no hay fila (no autorizado / inexistente)", async () => {
    h.rpc.mockResolvedValueOnce({ data: [] });
    expect(await getDeal("d9")).toBeNull();
  });
});
