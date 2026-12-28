import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  signUp: vi.fn().mockResolvedValue({ error: null }),
  signIn: vi.fn().mockResolvedValue({ error: null }),
}));
vi.mock("@shared/lib/supabase", () => ({ supabase: { auth: { signUp: h.signUp, signInWithPassword: h.signIn } } }));

import { signUpProfessional, signInProfessional } from "@shared/directorio/directorio-auth";

describe("directorio-auth: el profesional nace SIN tenant (vía signup_source)", () => {
  it("signUpProfessional marca signup_source=professional_directory", async () => {
    const err = await signUpProfessional("a@b.com", "secret123");
    expect(err).toBeNull();
    expect(h.signUp).toHaveBeenCalledWith(expect.objectContaining({
      email: "a@b.com", password: "secret123",
      options: expect.objectContaining({ data: { signup_source: "professional_directory" } }),
    }));
  });

  it("signInProfessional usa password y propaga el mensaje de error", async () => {
    h.signIn.mockResolvedValueOnce({ error: { message: "bad creds" } });
    const err = await signInProfessional("a@b.com", "x");
    expect(h.signIn).toHaveBeenCalledWith({ email: "a@b.com", password: "x" });
    expect(err).toBe("bad creds");
  });
});
