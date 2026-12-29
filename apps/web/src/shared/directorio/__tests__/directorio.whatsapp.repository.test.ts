import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { getMyWhatsapp, setMyWhatsapp, getPublicWhatsapp } from "@shared/directorio/directorio-whatsapp.repository";

describe("directorio.whatsapp.repository (DIR-R13)", () => {
  it("getMyWhatsapp mapea la fila propia", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ whatsapp: "10000000000", whatsapp_public: true }], error: null });
    expect(await getMyWhatsapp()).toEqual({ whatsapp: "10000000000", isPublic: true });
    h.rpc.mockResolvedValueOnce({ data: [], error: null });
    expect(await getMyWhatsapp()).toEqual({ whatsapp: "", isPublic: false });
  });

  it("setMyWhatsapp devuelve null si ok y propaga código/error", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await setMyWhatsapp("10000000000", true)).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("set_my_whatsapp", { _whatsapp: "10000000000", _public: true });
    h.rpc.mockResolvedValueOnce({ data: "not_found", error: null });
    expect(await setMyWhatsapp("x", false)).toBe("not_found");
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "boom" } });
    expect(await setMyWhatsapp("x", false)).toBe("boom");
  });

  it("getPublicWhatsapp devuelve el número o null (y null en error)", async () => {
    h.rpc.mockResolvedValueOnce({ data: "10000000000", error: null });
    expect(await getPublicWhatsapp("buzones-abc")).toBe("10000000000");
    h.rpc.mockResolvedValueOnce({ data: null, error: null });
    expect(await getPublicWhatsapp("x")).toBeNull();
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "nope" } });
    expect(await getPublicWhatsapp("x")).toBeNull();
  });
});
