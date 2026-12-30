import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { setMyAvatar } from "@shared/directorio/directorio-avatar";

describe("directorio-avatar: el pro guarda su foto de perfil", () => {
  it("setMyAvatar devuelve null en 'ok' y llama set_my_avatar con la URL", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await setMyAvatar("https://cdn.example/x.webp")).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("set_my_pro_avatar", { _url: "https://cdn.example/x.webp" });
  });

  it("setMyAvatar propaga códigos distintos de 'ok'", async () => {
    h.rpc.mockResolvedValueOnce({ data: "not_found", error: null });
    expect(await setMyAvatar("https://cdn.example/x.webp")).toBe("not_found");
  });
});
