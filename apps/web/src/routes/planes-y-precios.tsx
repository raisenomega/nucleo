import { createFileRoute } from "@tanstack/react-router";
import { useMounted } from "@shared/hooks/useMounted";
import { PublicBrandProvider } from "@landing-public/presentation/PublicBrandProvider";
import { PlansPage } from "@landing-public/presentation/plans/PlansPage";
import { loadTenantSeo, tenantPageHead } from "@shared/seo/tenant-page-head";
import { currentLang } from "@shared/seo/lang";

// Ruta pública PROPIA del tenant (planes y precios). Path "/planes-y-precios" para NO colisionar con
// "/planes" (_authenticated/planes.tsx = selección de plan de la plataforma / "precios de Núcleo").
export const Route = createFileRoute("/planes-y-precios")({
  loader: async () => ({ tenantSeo: await loadTenantSeo(), lang: currentLang() }),
  head: ({ loaderData }) => tenantPageHead(loaderData?.lang === "en" ? "Plans & pricing" : "Planes y precios", loaderData?.tenantSeo),
  component: Page,
});

function Page() {
  const mounted = useMounted();
  if (!mounted) return <div className="min-h-screen bg-background" />;
  return <PublicBrandProvider><PlansPage /></PublicBrandProvider>;
}
