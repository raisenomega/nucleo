import { describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "@shared/i18n";
import { DIRECTORIO_URL } from "@shared/directorio/directorio.constants";
import "../../routes/portal/_app/directory";

// /portal/_app/directory pintada sin DOM: el CTA "Únete a nuestro ecosistema" debe apuntar al subdominio del Directorio.
const route = vi.hoisted(() => ({ page: null as (() => ReactElement) | null }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (o: { component: () => ReactElement }) => { route.page = o.component; return o; },
}));

function renderPage(): string {
  const Page = route.page;
  if (!Page) throw new Error("la ruta no registró su componente");
  return renderToStaticMarkup(<I18nProvider><Page /></I18nProvider>);
}

describe("/portal/_app/directory: cartel al ecosistema", () => {
  it("tiene un enlace que apunta a directorio.nucleoraisen.com", () => {
    const html = renderPage();
    expect(html).toContain(`href="${DIRECTORIO_URL}"`);
    expect(html).toMatch(/ecosistema/i);
  });
});
