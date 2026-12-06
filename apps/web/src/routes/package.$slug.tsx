import { createFileRoute } from "@tanstack/react-router";
import { useMounted } from "@shared/hooks/useMounted";
import { PublicBrandProvider } from "@landing-public/presentation/PublicBrandProvider";
import { PackageDetailPage } from "@landing-public/presentation/detail/PackageDetailPage";
import { loadTenantSeo, tenantPageHead } from "@shared/seo/tenant-page-head";
import { currentLang } from "@shared/seo/lang";
import { fetchLandingPackageName } from "@landing-public/infrastructure/item-seo.repository";

// `order` sólo viaja si vino en la URL (patrón anti-redirect-307). El link compartido es /{kind}/{slug}?order=1
// → abre directo el formulario de pedido+pago de este ítem. El head lleva la identidad del tenant (ley White-label).
export const Route = createFileRoute("/package/$slug")({
  validateSearch: (s: Record<string, unknown>): { order?: true } =>
    (s.order === true || s.order === "true" || s.order === "1" ? { order: true } : {}),
  loader: async ({ params }) => {
    const lang = currentLang();
    const tenantSeo = await loadTenantSeo();
    const name = tenantSeo ? await fetchLandingPackageName(params.slug, lang) : null;
    return { tenantSeo, name, lang };
  },
  head: ({ loaderData }) =>
    tenantPageHead(loaderData?.name ?? (loaderData?.lang === "en" ? "Package" : "Paquete"), loaderData?.tenantSeo),
  component: Page,
});

function Page() {
  const { slug } = Route.useParams();
  const { order } = Route.useSearch();
  const mounted = useMounted();
  if (!mounted) return <div className="min-h-screen bg-background" />;
  return <PublicBrandProvider><PackageDetailPage slug={slug} openOrder={!!order} /></PublicBrandProvider>;
}
