import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { setMyAvailability, getMyAvailability } from "@shared/directorio/directorio-availability";

describe("directorio-availability: el pro configura su disponibilidad", () => {
  it("setMyAvailability devuelve null en 'ok' y manda estado/nota/franjas", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    const err = await setMyAvailability({ status: "ocupado", note: "", hours: ["lun_vie", "24_7"] });
    expect(err).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("set_my_availability", expect.objectContaining({
      _status: "ocupado", _hours: ["lun_vie", "24_7"],
    }));
  });

  it("setMyAvailability propaga códigos distintos de 'ok'", async () => {
    h.rpc.mockResolvedValueOnce({ data: "invalid_status", error: null });
    expect(await setMyAvailability({ status: "x", note: "", hours: [] })).toBe("invalid_status");
  });

  it("getMyAvailability mapea la primera fila o null", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ status: "disponible", note: "n", hours: ["noches"] }] });
    const a = await getMyAvailability();
    expect(a?.status).toBe("disponible");
    expect(a?.hours).toEqual(["noches"]);
    h.rpc.mockResolvedValueOnce({ data: [] });
    expect(await getMyAvailability()).toBeNull();
  });
});
