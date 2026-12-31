import { describe, expect, it, vi, beforeEach } from "vitest";

const h = vi.hoisted(() => ({ upload: vi.fn(), createSignedUrl: vi.fn(), rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({
  supabase: {
    storage: { from: () => ({ upload: h.upload, createSignedUrl: h.createSignedUrl }) },
    rpc: h.rpc,
  },
}));

import { uploadDealAttachment, sendDealAttachment, signedAttachmentUrl } from "@shared/directorio/directorio-deal-attachments";

const file = (size: number, name: string) => ({ size, name, type: "application/pdf" }) as unknown as File;

describe("directorio-deal-attachments (DIR-4e·R2)", () => {
  beforeEach(() => { h.upload.mockReset(); h.createSignedUrl.mockReset(); h.rpc.mockReset(); });

  it("rechaza archivo > 10 MB sin tocar storage", async () => {
    expect(await uploadDealAttachment("d1", file(11 * 1024 * 1024, "big.pdf"))).toEqual({ error: "file_too_large" });
    expect(h.upload).not.toHaveBeenCalled();
  });

  it("sube a {dealId}/… y devuelve el nombre original", async () => {
    h.upload.mockResolvedValueOnce({ error: null });
    const r = await uploadDealAttachment("d1", file(1000, "brief.pdf"));
    const path = h.upload.mock.calls[0]?.[0] as string;
    expect(path.startsWith("d1/")).toBe(true);
    expect(path.endsWith(".pdf")).toBe(true);
    expect(r).toMatchObject({ name: "brief.pdf" });
  });

  it("propaga el error de storage", async () => {
    h.upload.mockResolvedValueOnce({ error: { message: "boom" } });
    expect(await uploadDealAttachment("d1", file(1000, "x.pdf"))).toEqual({ error: "boom" });
  });

  it("sendDealAttachment llama el RPC con los 4 args; null si ok, mensaje si error", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    expect(await sendDealAttachment("d1", "", "d1/x.pdf", "brief.pdf")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("send_deal_attachment", { _deal_id: "d1", _body: "", _attachment_path: "d1/x.pdf", _attachment_name: "brief.pdf" });
    h.rpc.mockResolvedValueOnce({ error: { message: "not_a_party" } });
    expect(await sendDealAttachment("d1", "", "p", "n")).toBe("not_a_party");
  });

  it("signedAttachmentUrl devuelve la URL firmada; null si error", async () => {
    h.createSignedUrl.mockResolvedValueOnce({ data: { signedUrl: "https://x/signed" }, error: null });
    expect(await signedAttachmentUrl("d1/x.pdf")).toBe("https://x/signed");
    h.createSignedUrl.mockResolvedValueOnce({ data: null, error: { message: "denied" } });
    expect(await signedAttachmentUrl("d1/x.pdf")).toBeNull();
  });
});
