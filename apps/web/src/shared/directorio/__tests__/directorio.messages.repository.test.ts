import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listDealMessages, sendDealMessage } from "@shared/directorio/directorio.messages.repository";

describe("directorio.messages.repository: mensajería del deal (DIR-4c)", () => {
  it("listDealMessages llama list_deal_messages con el id y mapea snake→camel", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "m1", body: "Hola", created_at: "2026-12-28T00:00:00Z", mine: true }] });
    const rows = await listDealMessages("d1");
    expect(h.rpc).toHaveBeenCalledWith("list_deal_messages", { _deal_id: "d1" });
    expect(rows[0]).toEqual({ id: "m1", body: "Hola", createdAt: "2026-12-28T00:00:00Z", mine: true });
  });

  it("listDealMessages tolera data null", async () => {
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listDealMessages("d1")).toEqual([]);
  });

  it("listDealMessages lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "forbidden" } });
    await expect(listDealMessages("d1")).rejects.toThrow("forbidden");
  });

  it("sendDealMessage llama send_deal_message con los args y devuelve null si OK", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    const err = await sendDealMessage("d1", "Buenas");
    expect(h.rpc).toHaveBeenCalledWith("send_deal_message", { _deal_id: "d1", _body: "Buenas" });
    expect(err).toBeNull();
  });

  it("sendDealMessage devuelve el mensaje de error de la RPC", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "empty_body" } });
    expect(await sendDealMessage("d1", "")).toBe("empty_body");
  });
});
