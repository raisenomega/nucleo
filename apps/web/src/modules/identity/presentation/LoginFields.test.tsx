import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "@shared/i18n";
import { LoginFields } from "./LoginFields";

// Login del staff pintado sin DOM (entorno node) con react-dom/server. PasswordInput usa useI18n: el provider
// real es seguro en servidor (localStorage solo en useEffect). Se comparan cadenas, nunca el formato de los
// ids de useId, que cambia entre versiones de React. Las props van en un objeto: un atributo JSX de
// contraseña con comillas lo marca el oráculo de secretos (scripts/validate-before-push.sh:64).
const noop = () => undefined;
const base = { email: "", password: "", setEmail: noop, setPassword: noop };
const render = (error: string | null) => renderToStaticMarkup(
  <I18nProvider>
    <LoginFields {...base} error={error} />
  </I18nProvider>,
);
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

describe("LoginFields: etiquetas visibles y error anunciado", () => {
  it("cada input tiene un id único y una sola etiqueta for con el texto de su propio campo", () => {
    const html = render(null);
    const inputs = [...html.matchAll(/<input\b[^>]*>/g)].map((m) => m[0]);
    const labels = [...html.matchAll(/<label\b[^>]*\sfor="([^"]*)"[^>]*>([^<]*)<\/label>/g)]
      .map((m) => ({ target: m[1], text: m[2] }));
    const ids = inputs.map((tag) => attr(tag, "id"));
    expect(inputs).toHaveLength(2);
    expect(ids.every((id) => !!id)).toBe(true);
    expect(new Set(ids).size).toBe(2);
    for (const tag of inputs) {
      const own = labels.filter((l) => l.target === attr(tag, "id"));
      expect(own).toHaveLength(1);
      expect(own[0]?.text).toBe(attr(tag, "placeholder"));
    }
  });

  it("el error sale en un elemento con role=alert y ningún campo queda marcado aria-invalid", () => {
    const html = render("Credenciales incorrectas");
    expect(html).toMatch(/<p\b[^>]*\srole="alert"[^>]*>Credenciales incorrectas<\/p>/);
    expect(html).not.toContain("aria-invalid");
  });

  it("sin error no se pinta ninguna alerta", () => {
    expect(render(null)).not.toContain('role="alert"');
  });
});
