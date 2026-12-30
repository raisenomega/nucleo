import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listMyCategoryProposals, proposeCategory } from "@shared/directorio/directorio-category-proposals";
import { listCategoryProposals, approveCategoryProposal } from "@shared/directorio/directorio-admin";

describe("directorio-category-proposals: el pro propone una categoría (pendiente de moderación)", () => {
  it("listMyCategoryProposals mapea label + status", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "p1", label: "Perito", status: "pending" }] });
    const rows = await listMyCategoryProposals();
    expect(h.rpc).toHaveBeenCalledWith("pro_list_my_category_proposals");
    expect(rows[0]).toEqual({ id: "p1", label: "Perito", status: "pending" });
  });

  it("proposeCategory devuelve null en 'ok' y propaga otros códigos", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await proposeCategory("Perito")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("propose_category", { _label: "Perito" });
    h.rpc.mockResolvedValueOnce({ data: "no_profile", error: null });
    expect(await proposeCategory("Perito")).toBe("no_profile");
  });

  it("admin listCategoryProposals mapea professionalName + approveCategoryProposal manda el id", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "c1", label: "Perito", professional_name: "Ana", created_at: "2026-12-30T00:00:00Z" }] });
    const rows = await listCategoryProposals();
    expect(rows[0]).toEqual({ id: "c1", label: "Perito", professionalName: "Ana", createdAt: "2026-12-30T00:00:00Z" });
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await approveCategoryProposal("c1")).toBeNull();
    expect(h.rpc).toHaveBeenLastCalledWith("admin_approve_category_proposal", { _id: "c1" });
  });
});
