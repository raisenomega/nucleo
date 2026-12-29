import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listProfessionalReviews } from "@shared/directorio/directorio.repository";

describe("directorio.repository: reseñas públicas del profesional (DIR-R12)", () => {
  it("listProfessionalReviews llama el RPC por slug y mapea snake→camel", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ rating: 5, comment: "Excelente", created_at: "2026-12-29T00:00:00Z" }], error: null });
    const rows = await listProfessionalReviews("buzones-abc123");
    expect(h.rpc).toHaveBeenCalledWith("_public_list_professional_reviews", { _slug: "buzones-abc123" });
    expect(rows).toEqual([{ rating: 5, comment: "Excelente", createdAt: "2026-12-29T00:00:00Z" }]);
  });

  it("tolera data no-array (null) devolviendo []", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: null });
    expect(await listProfessionalReviews("x")).toEqual([]);
  });
});
