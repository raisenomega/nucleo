import { describe, it, expect } from "vitest";
import { splitQuote } from "@connectors/application/split-quote";

describe("splitQuote", () => {
  it("separa el texto nuevo de la cita con atribución", () => {
    const body = "Nucleo 3\n\nOn Wed, Dec 2, 2026 at 11:00 PM Nucelo by Raisen\nwrote:\n\n> Nucleo true\n> mas";
    const r = splitQuote(body);
    expect(r.text).toBe("Nucleo 3");
    expect(r.quoted.startsWith("On Wed")).toBe(true);
    expect(r.quoted).toContain("> Nucleo true");
  });

  it("colapsa atribución de una sola línea 'On ... wrote:'", () => {
    const r = splitQuote("Hola\n\nOn X wrote:\n> cita");
    expect(r.text).toBe("Hola");
    expect(r.quoted).toBe("On X wrote:\n> cita");
  });

  it("sin cita devuelve todo como texto", () => {
    const r = splitQuote("Solo texto nuevo\nsegunda línea");
    expect(r.text).toBe("Solo texto nuevo\nsegunda línea");
    expect(r.quoted).toBe("");
  });

  it("cuerpo que empieza en cita deja texto vacío", () => {
    const r = splitQuote("> todo citado\n>> anidado");
    expect(r.text).toBe("");
    expect(r.quoted).toBe("> todo citado\n>> anidado");
  });
});
