import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listDirectorioCategories, listActiveProfessionals } from "@shared/directorio/directorio.repository";

describe("directorio.repository: lectura pública vía RPC _public_*", () => {
  it("listDirectorioCategories llama la RPC correcta y mapea snake_case → camelCase", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ key: "cpa", label_es: "Contabilidad / CPA", label_en: "Accounting / CPA", icon: "Calculator", license_board: "junta_contabilidad", sort_order: 10 }] });
    const cats = await listDirectorioCategories();
    expect(h.rpc).toHaveBeenCalledWith("_public_list_directorio_categories");
    expect(cats).toEqual([{ key: "cpa", labelEs: "Contabilidad / CPA", labelEn: "Accounting / CPA", icon: "Calculator", licenseBoard: "junta_contabilidad", sortOrder: 10 }]);
  });

  it("listActiveProfessionals pasa la categoría y mapea la ficha pública", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ slug: "ana-cpa", display_name: "Ana CPA", category: "cpa", specialty: "Corporativo", services: ["Cierre"], license_verified: true, years_experience: 8, tier: "elite", source: "directorio", rating_avg: 4.5, reviews_count: 12 }] });
    const pros = await listActiveProfessionals("cpa");
    expect(h.rpc).toHaveBeenCalledWith("_public_list_professionals", { _category: "cpa" });
    expect(pros[0]?.displayName).toBe("Ana CPA");
    expect(pros[0]?.services).toEqual(["Cierre"]);
    expect(pros[0]?.licenseVerified).toBe(true);
    expect(pros[0]?.tier).toBe("elite");
  });

  it("sin categoría pasa _category null y tolera data vacía", async () => {
    h.rpc.mockResolvedValueOnce({ data: null });
    const pros = await listActiveProfessionals();
    expect(h.rpc).toHaveBeenCalledWith("_public_list_professionals", { _category: null });
    expect(pros).toEqual([]);
  });
});
