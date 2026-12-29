import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { markDealDelivered, confirmDealCompleted, submitDealReview, getDealReview } from "@shared/directorio/directorio.close.repository";

describe("directorio.close.repository: entrega/cierre + reseña (DIR-4f)", () => {
  it("markDealDelivered llama mark_deal_delivered y devuelve null si la RPC responde ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await markDealDelivered("d1")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("mark_deal_delivered", { _deal_id: "d1" });
  });

  it("markDealDelivered devuelve el código cuando la RPC no responde ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "forbidden", error: null });
    expect(await markDealDelivered("d1")).toBe("forbidden");
  });

  it("markDealDelivered devuelve el mensaje de error de la RPC", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "boom" } });
    expect(await markDealDelivered("d1")).toBe("boom");
  });

  it("confirmDealCompleted llama confirm_deal_completed con el id", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await confirmDealCompleted("d1")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("confirm_deal_completed", { _deal_id: "d1" });
  });

  it("confirmDealCompleted propaga bad_stage", async () => {
    h.rpc.mockResolvedValueOnce({ data: "bad_stage", error: null });
    expect(await confirmDealCompleted("d1")).toBe("bad_stage");
  });

  it("submitDealReview llama submit_deal_review con rating y comentario", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await submitDealReview("d1", 5, "excelente")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("submit_deal_review", { _deal_id: "d1", _rating: 5, _comment: "excelente" });
  });

  it("submitDealReview propaga already_reviewed", async () => {
    h.rpc.mockResolvedValueOnce({ data: "already_reviewed", error: null });
    expect(await submitDealReview("d1", 4, "")).toBe("already_reviewed");
  });

  it("getDealReview mapea la fila snake→camel", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ rating: 5, comment: "muy bien", created_at: "2026-12-28T00:00:00Z" }], error: null });
    const r = await getDealReview("d1");
    expect(h.rpc).toHaveBeenCalledWith("get_deal_review", { _deal_id: "d1" });
    expect(r).toEqual({ rating: 5, comment: "muy bien", createdAt: "2026-12-28T00:00:00Z" });
  });

  it("getDealReview normaliza comment null a cadena vacía y data vacía a null", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ rating: 3, comment: null, created_at: "2026-12-28T00:00:00Z" }], error: null });
    expect((await getDealReview("d1"))?.comment).toBe("");
    h.rpc.mockResolvedValueOnce({ data: [], error: null });
    expect(await getDealReview("d1")).toBeNull();
  });

  it("getDealReview lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "forbidden" } });
    await expect(getDealReview("d1")).rejects.toThrow("forbidden");
  });
});
