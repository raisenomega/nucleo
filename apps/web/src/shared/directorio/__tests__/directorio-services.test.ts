import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listMyServices, addMyService, updateMyService, deleteMyService } from "@shared/directorio/directorio-services";

describe("directorio-services: servicios reservables del pro", () => {
  it("listMyServices mapea filas (duración numérica, tipo válido, precio)", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "s1", name: "Consulta", duration_minutes: 45, reserve_type: "deposit", reserve_price: "25" }] });
    const rows = await listMyServices();
    expect(h.rpc).toHaveBeenCalledWith("pro_list_my_services");
    expect(rows[0]).toEqual({ id: "s1", name: "Consulta", durationMinutes: 45, reserveType: "deposit", reservePrice: 25 });
  });

  it("listMyServices cae a defaults seguros (tipo inválido→none, sin precio→null)", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "s2", name: "X", reserve_type: "bogus" }] });
    const rows = await listMyServices();
    expect(rows[0]).toEqual({ id: "s2", name: "X", durationMinutes: 30, reserveType: "none", reservePrice: null });
  });

  it("addMyService manda los 4 argumentos y devuelve null sin error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await addMyService("Consulta", 30, "free", null)).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_add_service", { _name: "Consulta", _duration_minutes: 30, _reserve_type: "free", _reserve_price: null });
  });

  it("updateMyService propaga el mensaje de error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "bad_type" } });
    expect(await updateMyService("s9", 60, "deposit", 10)).toBe("bad_type");
    expect(h.rpc).toHaveBeenCalledWith("pro_update_service", { _id: "s9", _duration_minutes: 60, _reserve_type: "deposit", _reserve_price: 10 });
  });

  it("deleteMyService pasa el id", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await deleteMyService("s3")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_delete_service", { _id: "s3" });
  });
});
