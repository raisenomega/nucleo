import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@shared/lib/supabase", () => ({ supabase: { rpc: h.rpc } }));

import { registerProfessional, getMyProfessional, updateMyProfessional, getMyProfessionalEdit } from "@shared/directorio/directorio-onboarding";
import type { ProOnboardingInput } from "@shared/directorio/professional.types";

const input: ProOnboardingInput = {
  displayName: "Juan CPA", category: "cpa", specialty: "Contabilidad", services: ["Taxes"],
  licenseNumber: "PR-1", licenseBoard: "junta_contabilidad", yearsExperience: 5,
  rateDisplay: "$85/h", coverageZone: "toda_la_isla", bio: "Hola",
  taxId: "", coverageZones: [],
};

describe("directorio-onboarding: el profesional crea su ficha vía RPC definer", () => {
  it("registerProfessional llama register_professional con auth.uid() (sin user_id en params)", async () => {
    h.rpc.mockResolvedValueOnce({ error: null });
    const err = await registerProfessional(input);
    expect(err).toBeNull();
    expect(h.rpc).toHaveBeenCalledWith("register_professional", expect.objectContaining({
      _display_name: "Juan CPA", _category: "cpa", _specialty: "Contabilidad", _services: ["Taxes"],
    }));
    const params = h.rpc.mock.calls[0]?.[1];
    expect(params).not.toHaveProperty("_user_id");
  });

  it("registerProfessional propaga el mensaje de error del RPC", async () => {
    h.rpc.mockResolvedValueOnce({ error: { message: "invalid_category" } });
    expect(await registerProfessional(input)).toBe("invalid_category");
  });

  it("getMyProfessional mapea la primera fila (snake→camel) o null si no hay ficha", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ slug: "juan-cpa-ab12", display_name: "Juan CPA", status: "pending", license_verified: false }] });
    const mine = await getMyProfessional();
    expect(mine?.slug).toBe("juan-cpa-ab12");
    expect(mine?.status).toBe("pending");
    expect(mine?.licenseVerified).toBe(false);

    h.rpc.mockResolvedValueOnce({ data: [] });
    expect(await getMyProfessional()).toBeNull();
  });

  it("updateMyProfessional devuelve null en 'ok' y propaga otros códigos del RPC", async () => {
    h.rpc.mockResolvedValueOnce({ data: "ok", error: null });
    expect(await updateMyProfessional(input)).toBeNull();
    expect(h.rpc).toHaveBeenLastCalledWith("update_my_professional", expect.objectContaining({
      _display_name: "Juan CPA", _category: "cpa", _services: ["Taxes"], _coverage_zones: [],
    }));
    h.rpc.mockResolvedValueOnce({ data: "invalid_category", error: null });
    expect(await updateMyProfessional(input)).toBe("invalid_category");
  });

  it("getMyProfessionalEdit mapea la primera fila (snake→camel) o null si no hay ficha", async () => {
    h.rpc.mockResolvedValueOnce({ data: [{ display_name: "Juan CPA", category: "cpa", specialty: "Contabilidad", services: ["Taxes"], years_experience: 5, rate_display: "$85/h", coverage_zone: "toda_la_isla", bio: "Hola", tax_id: "EIN-1", coverage_zones: ["Ponce", "Caguas"] }] });
    const e = await getMyProfessionalEdit();
    expect(e?.displayName).toBe("Juan CPA");
    expect(e?.services).toEqual(["Taxes"]);
    expect(e?.yearsExperience).toBe(5);
    expect(e?.taxId).toBe("EIN-1");
    expect(e?.coverageZones).toEqual(["Ponce", "Caguas"]);

    h.rpc.mockResolvedValueOnce({ data: [] });
    expect(await getMyProfessionalEdit()).toBeNull();
  });
});
