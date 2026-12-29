import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listProposalMessages, sendProposalMessage, getMyProposalId, unreadProposalMessages } from "@shared/directorio/proposal-thread.repository";

describe("directorio.proposal-thread.repository: hilo pre-adjudicación (DIR-R11)", () => {
  it("listProposalMessages mapea snake→camel y tolera null", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "m1", body: "hola", created_at: "2026-12-29T00:00:00Z", mine: true }], error: null });
    expect(await listProposalMessages("p1")).toEqual([{ id: "m1", body: "hola", createdAt: "2026-12-29T00:00:00Z", mine: true }]);
    expect(h.rpc).toHaveBeenCalledWith("list_proposal_messages", { _proposal_id: "p1" });
    h.rpc.mockResolvedValueOnce({ data: null, error: null });
    expect(await listProposalMessages("p1")).toEqual([]);
  });

  it("listProposalMessages lanza en error", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "boom" } });
    await expect(listProposalMessages("p1")).rejects.toThrow("boom");
  });

  it("sendProposalMessage devuelve null si ok y propaga código/forbidden", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await sendProposalMessage("p1", "hey")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("send_proposal_message", { _proposal_id: "p1", _body: "hey" });
    h.rpc.mockResolvedValueOnce({ data: "empty_body", error: null });
    expect(await sendProposalMessage("p1", "")).toBe("empty_body");
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "forbidden" } });
    expect(await sendProposalMessage("p1", "x")).toBe("forbidden");
  });

  it("getMyProposalId devuelve el id o null (y null en error)", async () => {
    h.rpc.mockResolvedValueOnce({ data: "p9", error: null });
    expect(await getMyProposalId("r1")).toBe("p9");
    expect(h.rpc).toHaveBeenCalledWith("get_my_proposal_id", { _request_id: "r1" });
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "nope" } });
    expect(await getMyProposalId("r1")).toBeNull();
  });

  it("unreadProposalMessages (DIR-R14) devuelve el conteo; 0 en error", async () => {
    h.rpc.mockResolvedValueOnce({ data: 2, error: null });
    expect(await unreadProposalMessages("p1")).toBe(2);
    expect(h.rpc).toHaveBeenCalledWith("unread_proposal_messages", { _proposal_id: "p1" });
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "x" } });
    expect(await unreadProposalMessages("p1")).toBe(0);
  });
});
