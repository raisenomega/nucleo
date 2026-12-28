import { defineConfig } from "vitest/config";
import { resolve } from "node:path";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

const r = (p: string) => resolve(import.meta.dirname, p);

// En Vercel: redirige el Build Output API (.vercel/output) a la RAÍZ del repo,
// donde vive package.json. Local (node-server) mantiene apps/web/.output.
const baseNitro = process.env.VERCEL ? { output: { dir: r(".vercel/output") } } : {};
// Handlers de servidor: manifest PWA + los 4 ficheros SEO/AEO. Van por Nitro (no por rutas de React) porque
// deben servirse como texto plano/XML sin pasar por el render de la SPA, y resuelven el host de la request
// para no exponer nunca datos de NÚCLEO en el dominio de un tenant.
const nitroConfig = {
  ...baseNitro,
  handlers: [
    { route: "/api/manifest.webmanifest", handler: r("apps/web/server/manifest-handler.ts") },
    { route: "/robots.txt", handler: r("apps/web/server/robots-handler.ts") },
    { route: "/favicon.ico", handler: r("apps/web/server/favicon-handler.ts") },
    { route: "/favicon.svg", handler: r("apps/web/server/favicon-handler.ts") },
    { route: "/sitemap.xml", handler: r("apps/web/server/sitemap-handler.ts") },
    { route: "/llms.txt", handler: r("apps/web/server/llms-handler.ts") },
    { route: "/llms-full.txt", handler: r("apps/web/server/llms-full-handler.ts") },
    // v2a.5: render server-side del PDF del contrato firmado. Verificado en prod que Vercel ejecuta los
    // handlers Nitro en Node v24 (no Edge), que es lo que permite renderToBuffer sin navegador.
    { route: "/api/contract-pdf", handler: r("apps/web/server/contract-pdf-handler.ts") },
  ],
};

// En tests (vitest) solo cargamos viteReact(): tanstackStart() transforma los módulos de ruta e
// inyecta una segunda instancia de React en el module-runner → "module is not defined" + suspense
// fantasma al renderizar una ruta (p.ej. portal-register). Los tests no necesitan tanstack-start,
// nitro ni tailwind, así que se omiten y queda una sola React.
const isTest = !!process.env.VITEST;

export default defineConfig({
  root: "apps/web",
  plugins: isTest ? [viteReact()] : [tailwindcss(), tanstackStart(), nitro(nitroConfig), viteReact()],
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@sales": r("apps/web/src/modules/sales"),
      "@finance": r("apps/web/src/modules/finance"),
      "@accounting": r("apps/web/src/modules/accounting"),
      "@fieldops": r("apps/web/src/modules/fieldops"),
      "@assets": r("apps/web/src/modules/assets"),
      "@tenant": r("apps/web/src/modules/tenant"),
      "@identity": r("apps/web/src/modules/identity"),
      "@cognition": r("apps/web/src/modules/cognition"),
      "@connectors": r("apps/web/src/modules/connectors"),
      "@crm": r("apps/web/src/modules/crm"),
      "@operations": r("apps/web/src/modules/operations"),
      "@hr": r("apps/web/src/modules/hr"),
      "@web-agent": r("apps/web/src/modules/web-agent"),
      "@documents": r("apps/web/src/modules/documents"),
      "@billing": r("apps/web/src/modules/billing"),
      "@quotes": r("apps/web/src/modules/quotes"),
      "@landing": r("apps/web/src/modules/landing"),
      "@landing-public": r("apps/web/src/modules/landing-public"),
      "@admin": r("apps/web/src/modules/admin"),
      "@forense": r("apps/web/src/modules/forense"),
      "@agenda": r("apps/web/src/modules/agenda"),
      "@orders": r("apps/web/src/modules/orders"),
      "@orders-public": r("apps/web/src/modules/orders-public"),
      "@order-forms": r("apps/web/src/modules/order-forms"),
      "@raisen-marketing": r("apps/web/src/modules/raisen-marketing"),
      "@directorio-public": r("apps/web/src/modules/directorio-public"),
      "@campaigns": r("apps/web/src/modules/campaigns"),
      "@shared": r("apps/web/src/shared"),
      "@brand": r("brand"),
    },
  },
});
