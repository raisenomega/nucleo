import { createFileRoute } from "@tanstack/react-router";
import { useMounted } from "@shared/hooks/useMounted";
import { PublicBrandProvider } from "@landing-public/presentation/PublicBrandProvider";
import { ProductDetailPage } from "@landing-public/presentation/detail/ProductDetailPage";
import { loadTenantSeo, tenantPageHead } from "@shared/seo/tenant-page-head";
import { currentLang } from "@shared/seo/lang";
import { fetchLandingProductName } from "@landing-public/infrastructure/item-seo.repository";

// `order` sólo viaja si vino en la URL (patrón anti-redirect-307, igual que servicios.$slug.tsx). El link
// compartido es /{kind}/{slug}?order=1 → abre directo el formulario de pedido+pago de este ítem.
export const Route = createFileRoute("/product/$slug")({
  validateSearch: (s: Record<string, unknown>): { order?: true } =>
    (s.order === true || s.order === "true" || s.order === "1" ? { order: true } : {}),
  loader: async ({ params }) => {
    const lang = currentLang();
    const tenantSeo = await loadTenantSeo();
    const name = tenantSeo ? await fetchLandingProductName(params.slug, lang) : null;
    return { tenantSeo, name, lang };
  },
  head: ({ loaderData }) =>
    tenantPageHead(loaderData?.name ?? (loaderData?.lang === "en" ? "Product" : "Producto"), loaderData?.tenantSeo),
  component: Page,
});

function Page() {
  const { slug } = Route.useParams();
  const { order } = Route.useSearch();
  const mounted = useMounted();
  if (!mounted) return <div className="min-h-screen bg-background" />;
  return <PublicBrandProvider><ProductDetailPage slug={slug} openOrder={!!order} /></PublicBrandProvider>;
}
