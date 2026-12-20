import { createFileRoute } from "@tanstack/react-router";
import { useMounted } from "@shared/hooks/useMounted";
import { PublicBrandProvider } from "@landing-public/presentation/PublicBrandProvider";
import { ProductsPage } from "@landing-public/presentation/products/ProductsPage";
import { loadTenantSeo, tenantPageHead } from "@shared/seo/tenant-page-head";
import { currentLang } from "@shared/seo/lang";

// Ruta pública PROPIA del tenant: todos los productos. Path "/productos" (libre; NO colisiona con
// "/planes" = _authenticated/planes.tsx = planes de la plataforma, ni con "/product/$slug").
export const Route = createFileRoute("/productos")({
  loader: async () => ({ tenantSeo: await loadTenantSeo(), lang: currentLang() }),
  head: ({ loaderData }) => tenantPageHead(loaderData?.lang === "en" ? "Products" : "Productos", loaderData?.tenantSeo),
  component: Page,
});

function Page() {
  const mounted = useMounted();
  if (!mounted) return <div className="min-h-screen bg-background" />;
  return <PublicBrandProvider><ProductsPage /></PublicBrandProvider>;
}
