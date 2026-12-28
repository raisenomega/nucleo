import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listProRequests } from "@shared/directorio/directorio.requests.repository";

describe("directorio.requests.repository: inbox del profesional (DIR-3b)", () => {
  it("listProRequests llama pro_list_requests y mapea snake_case → camelCase", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "r1", category: "cpa", service_type: "Cierre fiscal 2025", detail: "Necesito cierre", contact_phone: "n/a", urgency: "alta", status: "new", created_at: "2026-12-28T00:00:00Z" }] });
    const rows = await listProRequests();
    expect(h.rpc).toHaveBeenCalledWith("pro_list_requests");
    expect(rows[0]).toEqual({ id: "r1", category: "cpa", serviceType: "Cierre fiscal 2025", detail: "Necesito cierre", contactPhone: "n/a", urgency: "alta", status: "new", createdAt: "2026-12-28T00:00:00Z" });
  });

  it("tolera data null (sin solicitudes) y teléfono nulo", async () => {
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listProRequests()).toEqual([]);
    h.rpc.mockResolvedValueOnce({ data: [{ id: "r2", category: "legal", service_type: "Consulta", detail: "x", contact_phone: null, urgency: "normal", status: "viewed", created_at: "2026-12-28T00:00:00Z" }] });
    const rows = await listProRequests();
    expect(rows[0]?.contactPhone).toBe("");
  });

  it("lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "denegado" } });
    await expect(listProRequests()).rejects.toThrow("denegado");
  });
});
