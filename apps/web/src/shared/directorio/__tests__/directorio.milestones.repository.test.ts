import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listDealMilestones, addDealMilestone, toggleDealMilestone } from "@shared/directorio/directorio.milestones.repository";

describe("directorio.milestones.repository: hitos del deal (DIR-4d)", () => {
  it("listDealMilestones llama list_deal_milestones y mapea snake→camel", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "x1", name: "Entregar borrador", due_date: "2026-12-31", status: "pending", completed_at: null }] });
    const rows = await listDealMilestones("d1");
    expect(h.rpc).toHaveBeenCalledWith("list_deal_milestones", { _deal_id: "d1" });
    expect(rows[0]).toEqual({ id: "x1", name: "Entregar borrador", dueDate: "2026-12-31", status: "pending", completedAt: null });
  });

  it("listDealMilestones tolera data null", async () => {
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listDealMilestones("d1")).toEqual([]);
  });

  it("listDealMilestones lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "forbidden" } });
    await expect(listDealMilestones("d1")).rejects.toThrow("forbidden");
  });

  it("addDealMilestone llama add_deal_milestone con los args (fecha o null) y devuelve null si OK", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await addDealMilestone("d1", "Revisión", "2026-12-31")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("add_deal_milestone", { _deal_id: "d1", _name: "Revisión", _due_date: "2026-12-31" });
    h.rpc.mockResolvedValueOnce({ error: null });
    await addDealMilestone("d1", "Sin fecha", null);
    expect(h.rpc).toHaveBeenLastCalledWith("add_deal_milestone", { _deal_id: "d1", _name: "Sin fecha", _due_date: null });
  });

  it("addDealMilestone devuelve el mensaje de error de la RPC", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "empty_name" } });
    expect(await addDealMilestone("d1", "", null)).toBe("empty_name");
  });

  it("toggleDealMilestone llama toggle_deal_milestone con el id", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await toggleDealMilestone("x9")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("toggle_deal_milestone", { _milestone_id: "x9" });
  });
});
