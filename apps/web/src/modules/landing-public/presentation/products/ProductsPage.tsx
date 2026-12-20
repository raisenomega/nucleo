import { SearchX, AlertCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { isLoading, isError } from "@shared/types/fetch-state.types";
import { EmptyState } from "@shared/components/loading";
import { usePublicBrand } from "@landing-public/presentation/usePublicBrand.hook";
import { useLandingCatalog } from "@landing-public/presentation/useLandingCatalog.hook";
import { useDetailSeo } from "@landing-public/presentation/detail/useDetailSeo.hook";
import { DetailShell } from "@landing-public/presentation/detail/DetailShell";
import { CatalogItemCard } from "@landing-public/presentation/catalog/CatalogItemCard";
import { CatalogGridSkeleton } from "@landing-public/presentation/catalog/CatalogGridSkeleton";
import { LoadMoreButton } from "@landing-public/presentation/catalog/LoadMoreButton";
import { PublicFooter } from "@landing-public/presentation/footer/PublicFooter";
import { FloatingButton } from "@landing-public/primitives/FloatingButton";

// Página pública "Productos": TODOS los productos del tenant en grid de 4 columnas (card del Clásico),
// SIN tope (paginación load-more). Alcanzada desde la barra CTA del Moderno. Reusa catálogo type=products
// (plural — el RPC filtra _type in ('all','products'); 'product' singular no matchea y da vacío).
export function ProductsPage() {
  const { t } = useI18n();
  const s = usePublicBrand();
  const { state, items, hasMore, loadMore, retry } = useLandingCatalog(null, "products");
  useDetailSeo(s.status === "ready" ? `${t("lpProductsPageTitle")} | ${s.brand.displayName}` : undefined);
  if (s.status !== "ready") return <div className="min-h-screen bg-background" />;
  return (
    <DetailShell brand={s.brand}>
      <header className="mx-auto max-w-7xl px-6 pt-8">
        <nav aria-label="breadcrumb" className="text-sm text-[color:hsl(var(--lp-muted))]">
          <Link to="/" className="hover:underline">{t("lpDetailBreadcrumbHome")}</Link><span className="mx-2" aria-hidden>›</span><span className="text-[color:hsl(var(--lp-fg))]">{t("lpProductsPageTitle")}</span>
        </nav>
        <h1 style={{ fontSize: "var(--text-h1)" }} className="mt-3 font-bold">{t("lpProductsPageTitle")}</h1>
        <p className="mt-1 text-base text-[color:hsl(var(--lp-muted))]">{t("lpProductsPageSubtitle")}</p>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-8">
        {isLoading(state) && items.length === 0 ? <CatalogGridSkeleton />
          : isError(state) && items.length === 0 ? <EmptyState icon={AlertCircle} title={t("lpCatalogErrorTitle")} size="lg"><FloatingButton onClick={retry}>{t("lpCatalogErrorRetry")}</FloatingButton></EmptyState>
          : items.length === 0 ? <EmptyState icon={SearchX} title={t("lpCatalogEmptyTitle")} description={t("lpCatalogEmptyDescription")} size="lg" />
          : <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((i) => <CatalogItemCard key={`${i.kind}-${i.id}`} item={i} />)}
              </div>
              {hasMore && <LoadMoreButton loading={isLoading(state)} onClick={loadMore} />}
            </>}
      </div>
      <PublicFooter brand={s.brand} tagline="" />
    </DetailShell>
  );
}
