import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listMyCertifications, listPublicCertifications, addMyCertification, deleteMyCertification } from "@shared/directorio/directorio-certifications";

describe("directorio-certifications: certificaciones/licencias del pro", () => {
  it("listMyCertifications mapea filas (verified booleano)", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "c1", name: "CPA", issuer: "Junta", verified: true }] });
    const rows = await listMyCertifications();
    expect(h.rpc).toHaveBeenCalledWith("pro_list_my_certifications");
    expect(rows[0]).toEqual({ id: "c1", name: "CPA", issuer: "Junta", verified: true });
  });

  it("listPublicCertifications pasa el slug y devuelve [] si no hay datos", async () => {
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listPublicCertifications("ana-pro")).toEqual([]);
    expect(h.rpc).toHaveBeenCalledWith("_public_list_professional_certifications", { _slug: "ana-pro" });
  });

  it("addMyCertification manda nombre/emisor y devuelve null sin error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await addMyCertification("CPA", "Junta")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_add_certification", { _name: "CPA", _issuer: "Junta" });
  });

  it("deleteMyCertification propaga el mensaje de error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "not_owner" } });
    expect(await deleteMyCertification("c9")).toBe("not_owner");
    expect(h.rpc).toHaveBeenCalledWith("pro_delete_certification", { _id: "c9" });
  });
});
