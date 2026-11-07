// @vitest-environment node
import { describe, expect, it } from "vitest";
import { jsonForScript } from "./json-for-script";

// Las secuencias peligrosas se arman por código: el fichero no lleva ninguna pegada como literal.
const ch = (code: number): string => String.fromCharCode(code);
const LT = ch(60); const GT = ch(62); const AMP = ch(38); const LS = ch(0x2028); const PS = ch(0x2029);
const closeTag = (name: string): string => `${LT}/${name}${GT}`;

describe("jsonForScript", () => {
  it("cierre de script (minúscula y mayúscula) anidado en un array: ni un menor-que en la salida y el parse da el mismo objeto", () => {
    const input = { mainEntity: [{ name: `a${closeTag("script")}b`, acceptedAnswer: { text: `${closeTag("SCRIPT")}x` } }] };
    const out = jsonForScript(input);
    expect(out).not.toContain(LT);
    expect(JSON.parse(out)).toEqual(input);
  });

  it("apertura y cierre de comentario HTML: no aparecen literales y la ida y vuelta da lo mismo", () => {
    const input = { description: `${LT}!-- a --${GT}` };
    const out = jsonForScript(input);
    expect(out).not.toContain(`${LT}!--`);
    expect(out).not.toContain(`--${GT}`);
    expect(JSON.parse(out)).toEqual(input);
  });

  it("& y los separadores U+2028/U+2029: ninguno queda sin escapar", () => {
    const input = { name: `A ${AMP} B${LS}C${PS}D` };
    const out = jsonForScript(input);
    for (const c of [AMP, LS, PS]) expect(out).not.toContain(c);
    expect(JSON.parse(out)).toEqual(input);
  });

  it("control: sin esos cinco caracteres sale idéntico a JSON.stringify", () => {
    const input = { "@context": "https://schema.org", "@type": "Service", name: "Limpieza Muñoz", description: `Café con "comillas" y 100%`, url: "https://ej.com/c/x" };
    expect(jsonForScript(input)).toBe(JSON.stringify(input));
  });
});
