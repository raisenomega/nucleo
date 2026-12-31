import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listTenantRequests, listTenantProposals, acceptProposal, declineProposal, sendToDealRoom } from "@shared/directorio/directorio.deals.repository";

describe("directorio.deals.repository: adjudicación del tenant (DIR-4a)", () => {
  it("listTenantRequests llama tenant_list_requests y mapea snake→camel", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "r1", category: "cpa", service_type: "Cierre fiscal", detail: "x", urgency: "alta", status: "new", created_at: "2026-12-28T00:00:00Z", proposals_count: 2 }] });
    const rows = await listTenantRequests();
    expect(h.rpc).toHaveBeenCalledWith("tenant_list_requests");
    expect(rows[0]).toEqual({ id: "r1", category: "cpa", serviceType: "Cierre fiscal", detail: "x", urgency: "alta", status: "new", createdAt: "2026-12-28T00:00:00Z", proposalsCount: 2 });
  });

  it("listTenantRequests tolera data null y proposals_count null (→0)", async () => {
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listTenantRequests()).toEqual([]);
    h.rpc.mockResolvedValueOnce({ data: [{ id: "r2", category: "legal", service_type: "C", detail: "x", urgency: "normal", status: "viewed", created_at: "2026-12-28T00:00:00Z", proposals_count: null }] });
    const rows = await listTenantRequests();
    expect(rows[0]?.proposalsCount).toBe(0);
  });

  it("listTenantRequests lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "denegado" } });
    await expect(listTenantRequests()).rejects.toThrow("denegado");
  });

  it("listTenantProposals llama tenant_list_proposals con el id y mapea; price_note null→''", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "p1", professional_slug: "ana-cpa", professional_name: "Ana", avatar_url: null, scope: "Alcance", price_amount: 850, price_note: null, estimated_days: 5, status: "sent", created_at: "2026-12-28T00:00:00Z" }] });
    const rows = await listTenantProposals("r1");
    expect(h.rpc).toHaveBeenCalledWith("tenant_list_proposals", { _request_id: "r1" });
    expect(rows[0]).toEqual({ id: "p1", professionalSlug: "ana-cpa", professionalName: "Ana", avatarUrl: "", scope: "Alcance", priceAmount: 850, priceNote: "", estimatedDays: 5, status: "sent", createdAt: "2026-12-28T00:00:00Z" });
  });

  it("acceptProposal llama accept_proposal y devuelve null si OK", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    const err = await acceptProposal("p1");
    expect(h.rpc).toHaveBeenCalledWith("accept_proposal", { _proposal_id: "p1" });
    expect(err).toBeNull();
  });

  it("acceptProposal devuelve el mensaje de error de la RPC", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "request_not_open" } });
    expect(await acceptProposal("p1")).toBe("request_not_open");
  });

  it("declineProposal (DIR-R14) llama decline_proposal; null si ok, código/error si no", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await declineProposal("p1")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("decline_proposal", { _proposal_id: "p1" });
    h.rpc.mockResolvedValueOnce({ data: "forbidden", error: null });
    expect(await declineProposal("p1")).toBe("forbidden");
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "boom" } });
    expect(await declineProposal("p1")).toBe("boom");
  });

  it("sendToDealRoom (DIR-4e·R1) llama pro_send_to_deal_room; null si ok, mensaje si error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await sendToDealRoom("p1")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_send_to_deal_room", { _proposal_id: "p1" });
    h.rpc.mockResolvedValueOnce({ error: { message: "not_your_proposal" } });
    expect(await sendToDealRoom("p1")).toBe("not_your_proposal");
  });
});
