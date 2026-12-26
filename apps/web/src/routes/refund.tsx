import { createFileRoute } from "@tanstack/react-router";
import { useMounted } from "@shared/hooks/useMounted";
import { PublicBrandProvider } from "@landing-public/presentation/PublicBrandProvider";
import { TenantLegalPage } from "@landing-public/presentation/legal/TenantLegalPage";
import { loadTenantSeo, tenantPageHead } from "@shared/seo/tenant-page-head";
import { currentLang } from "@shared/seo/lang";

// SSR head propio: sin esto heredaba title:"Núcleo" del root (fuga de marca en el dominio del tenant).
export const Route = createFileRoute("/refund")({
  loader: async () => ({ tenantSeo: await loadTenantSeo(), lang: currentLang() }),
  head: ({ loaderData }) => tenantPageHead(loaderData?.lang === "en" ? "Refund Policy" : "Política de Reembolso", loaderData?.tenantSeo),
  component: Page,
});

function Page() {
  const mounted = useMounted();
  if (!mounted) return <div className="min-h-screen bg-background" />;
  return <PublicBrandProvider><TenantLegalPage policy="refund" titleKey="lpRefundTitle" /></PublicBrandProvider>;
}
