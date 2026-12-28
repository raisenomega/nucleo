import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listProfessionalsByStatus, setProfessionalStatus } from "@shared/directorio/directorio-admin";

describe("directorio-admin: moderación del super-admin", () => {
  it("listProfessionalsByStatus pide el estado y mapea (snake→camel)", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ user_id: "u1", display_name: "Juan", category: "cpa", status: "pending", services: ["Taxes"] }] });
    const rows = await listProfessionalsByStatus("pending");
    expect(h.rpc).toHaveBeenCalledWith("admin_list_professionals", { _status: "pending" });
    expect(rows[0]).toMatchObject({ userId: "u1", displayName: "Juan", category: "cpa", status: "pending", services: ["Taxes"] });
  });

  it("setProfessionalStatus envía user_id + status y propaga el error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await setProfessionalStatus("u1", "active")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("admin_set_professional_status", { _user_id: "u1", _status: "active" });

    h.rpc.mockResolvedValueOnce({ error: { message: "forbidden" } });
    expect(await setProfessionalStatus("u1", "active")).toBe("forbidden");
  });
});
