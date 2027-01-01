import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listCommissionRates, setCommissionRate } from "@shared/directorio/directorio.pro-commission-admin";

describe("directorio.pro-commission-admin (DIR-5·P0)", () => {
  it("listCommissionRates mapea snake→camel y tolera data no-array", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ plan_key: "default", label: "Por defecto", pct: 10, active: true, updated_at: "2027-01-01T00:00:00Z" }] });
    expect((await listCommissionRates())[0]).toEqual({ planKey: "default", label: "Por defecto", pct: 10, active: true, updatedAt: "2027-01-01T00:00:00Z" });
    expect(h.rpc).toHaveBeenCalledWith("admin_list_commission_rates");
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listCommissionRates()).toEqual([]);
  });
  it("listCommissionRates lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "not_superadmin" } });
    await expect(listCommissionRates()).rejects.toThrow("not_superadmin");
  });
  it("setCommissionRate llama admin_set_commission_rate con los args; null si OK, mensaje si error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await setCommissionRate("pro", "Pro", 12.5, true)).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("admin_set_commission_rate", { _plan_key: "pro", _label: "Pro", _pct: 12.5, _active: true });
    h.rpc.mockResolvedValueOnce({ error: { message: "bad_pct" } });
    expect(await setCommissionRate("pro", "Pro", 200, true)).toBe("bad_pct");
  });
});
