import { describe, expect, it } from "vitest";
import { validateProposal } from "@shared/directorio/proposal";

describe("proposal: validación pura (DIR-3c)", () => {
  it("exige un alcance de 10+ caracteres", () => {
    expect(validateProposal({ scope: "Cierre fiscal completo 2025" })).toBe(true);
    expect(validateProposal({ scope: "corto" })).toBe(false);
    expect(validateProposal({ scope: "   " })).toBe(false);
  });
});
