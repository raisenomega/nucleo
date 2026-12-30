import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { setMyRate, getMyRate } from "@shared/directorio/directorio-rate";

describe("directorio-rate: el pro fija su tarifa por hora estructurada", () => {
  it("setMyRate devuelve null en 'ok' y manda min/max", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await setMyRate({ min: 85, max: 120 })).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("set_my_rate", { _min: 85, _max: 120 });
  });

  it("setMyRate propaga códigos distintos de 'ok'", async () => {
    h.rpc.mockResolvedValueOnce({ data: "invalid_rate", error: null });
    expect(await setMyRate({ min: 200, max: 100 })).toBe("invalid_rate");
  });

  it("getMyRate mapea numeric (number o string) o null", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ rate_min: 85, rate_max: "120" }] });
    const r = await getMyRate();
    expect(r?.min).toBe(85);
    expect(r?.max).toBe(120);
    h.rpc.mockResolvedValueOnce({ data: [] });
    expect(await getMyRate()).toBeNull();
  });
});
