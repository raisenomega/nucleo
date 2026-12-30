import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listProfessionalReviews, submitProfessionalReview } from "@shared/directorio/directorio.repository";

describe("directorio.repository: reseñas públicas del profesional (DIR-R12)", () => {
  it("listProfessionalReviews llama el RPC por slug y mapea snake→camel con identidad del reseñador", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ rating: 5, comment: "Excelente", created_at: "2026-12-29T00:00:00Z", reviewer_name: "Ferretería Río", reviewer_logo: "https://x/logo.png" }], error: null });
    const rows = await listProfessionalReviews("buzones-abc123");
    expect(h.rpc).toHaveBeenCalledWith("_public_list_professional_reviews", { _slug: "buzones-abc123" });
    expect(rows).toEqual([{ rating: 5, comment: "Excelente", createdAt: "2026-12-29T00:00:00Z", reviewerName: "Ferretería Río", reviewerLogo: "https://x/logo.png" }]);
  });

  it("reviewer_logo no-string cae a null", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ rating: 4, comment: "", created_at: "2026-12-29T00:00:00Z", reviewer_name: "ACME", reviewer_logo: null }], error: null });
    const rows = await listProfessionalReviews("x");
    expect(rows[0]).toEqual({ rating: 4, comment: "", createdAt: "2026-12-29T00:00:00Z", reviewerName: "ACME", reviewerLogo: null });
  });

  it("tolera data no-array (null) devolviendo []", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: null });
    expect(await listProfessionalReviews("x")).toEqual([]);
  });
});

describe("directorio.repository: reseña directa del tenant (DIR-R33)", () => {
  it("submitProfessionalReview llama el RPC con slug/rating/comment y devuelve null en ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    const err = await submitProfessionalReview("buzones-abc123", 5, "Excelente servicio");
    expect(h.rpc).toHaveBeenCalledWith("submit_professional_review", { _slug: "buzones-abc123", _rating: 5, _comment: "Excelente servicio" });
    expect(err).toBeNull();
  });

  it("devuelve el motivo cuando el RPC no retorna ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "forbidden", error: null });
    expect(await submitProfessionalReview("x", 4, "")).toBe("forbidden");
  });

  it("devuelve el mensaje de error del RPC", async () => {
    h.rpc.mockResolvedValueOnce({ data: null, error: { message: "boom" } });
    expect(await submitProfessionalReview("x", 3, "")).toBe("boom");
  });
});
