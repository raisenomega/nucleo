import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { listPublicPortfolio, listMyPortfolio, addPortfolioItem, deletePortfolioItem } from "@shared/directorio/directorio-portfolio";

describe("directorio-portfolio: media del pro (DIR-R36)", () => {
  it("listPublicPortfolio pasa el slug y mapea snake→camel + media_type", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "x1", media_url: "https://u/v.mp4", media_type: "video", title: "Obra", taken_on: "2026-12-01", description: "d" }] });
    const rows = await listPublicPortfolio("ana-pro");
    expect(h.rpc).toHaveBeenCalledWith("_public_list_professional_portfolio", { _slug: "ana-pro" });
    expect(rows[0]).toEqual({ id: "x1", mediaUrl: "https://u/v.mp4", mediaType: "video", title: "Obra", takenOn: "2026-12-01", description: "d" });
  });

  it("media_type desconocido cae a photo y campos faltantes a ''", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ id: "x2", media_url: "https://u/i.jpg", media_type: "img" }] });
    const rows = await listMyPortfolio();
    expect(h.rpc).toHaveBeenCalledWith("pro_list_my_portfolio");
    expect(rows[0]).toEqual({ id: "x2", mediaUrl: "https://u/i.jpg", mediaType: "photo", title: "", takenOn: "", description: "" });
  });

  it("addPortfolioItem manda los campos y devuelve null en ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await addPortfolioItem("https://u/i.jpg", "photo", "T", "2026-12-01", "D")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_add_portfolio_item", { _media_url: "https://u/i.jpg", _media_type: "photo", _title: "T", _taken_on: "2026-12-01", _description: "D" });
  });

  it("addPortfolioItem devuelve el motivo cuando no es ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "bad_type", error: null });
    expect(await addPortfolioItem("u", "x", "", null, "")).toBe("bad_type");
  });

  it("deletePortfolioItem pasa el id y devuelve null en ok", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await deletePortfolioItem("x1")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_delete_portfolio_item", { _id: "x1" });
  });
});
