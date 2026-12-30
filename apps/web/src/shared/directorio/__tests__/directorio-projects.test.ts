import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listMyProjects, listPublicProjects, addMyProject, deleteMyProject } from "@shared/directorio/directorio-projects";

describe("directorio-projects: proyectos destacados del pro", () => {
  it("listMyProjects mapea filas (year number|string|null, rating)", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "p1", name: "Casa", year: "2024", rating: 5 }] });
    const rows = await listMyProjects();
    expect(h.rpc).toHaveBeenCalledWith("pro_list_my_projects");
    expect(rows[0]).toEqual({ id: "p1", name: "Casa", year: 2024, rating: 5 });
  });

  it("listPublicProjects pasa el slug y devuelve [] si no hay datos", async () => {
    h.rpc.mockResolvedValueOnce({ data: null });
    expect(await listPublicProjects("ana-pro")).toEqual([]);
    expect(h.rpc).toHaveBeenCalledWith("_public_list_professional_projects", { _slug: "ana-pro" });
  });

  it("addMyProject manda nombre/año/estrellas y devuelve null sin error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await addMyProject("Techo", 2023, 4)).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_add_project", { _name: "Techo", _year: 2023, _rating: 4 });
  });

  it("deleteMyProject propaga el mensaje de error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "not_owner" } });
    expect(await deleteMyProject("p9")).toBe("not_owner");
    expect(h.rpc).toHaveBeenCalledWith("pro_delete_project", { _id: "p9" });
  });
});
