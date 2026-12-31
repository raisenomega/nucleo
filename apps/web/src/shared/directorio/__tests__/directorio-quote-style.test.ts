import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { saveProQuoteStyle, getProQuoteStyle } from "@shared/directorio/directorio-quote-style";

describe("directorio-quote-style (DIR-4f·R5a)", () => {
  it("saveProQuoteStyle llama pro_save_quote_style con color+logo; null si OK, mensaje si error", async () => {
    const s = { primaryColor: "col-a", accentColor: "col-b", logoUrl: "https://cdn/x.png" };
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await saveProQuoteStyle(s)).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("pro_save_quote_style", { _primary: "col-a", _accent: "col-b", _logo: "https://cdn/x.png" });
    h.rpc.mockResolvedValueOnce({ error: { message: "nope" } });
    expect(await saveProQuoteStyle(s)).toBe("nope");
  });

  it("getProQuoteStyle mapea snake→camel y devuelve null si no hay fila", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ primary_color: "col-a", accent_color: "col-b", logo_url: "https://cdn/x.png" }] });
    expect(await getProQuoteStyle()).toEqual({ primaryColor: "col-a", accentColor: "col-b", logoUrl: "https://cdn/x.png" });
    h.rpc.mockResolvedValueOnce({ data: [] });
    expect(await getProQuoteStyle()).toBeNull();
  });

  it("getProQuoteStyle lanza si la RPC devuelve error", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "denegado" } });
    await expect(getProQuoteStyle()).rejects.toThrow("denegado");
  });
});
