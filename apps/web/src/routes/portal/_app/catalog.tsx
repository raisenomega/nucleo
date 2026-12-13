import { createFileRoute } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useLandingCatalog } from "@landing-public/presentation/useLandingCatalog.hook";
import { PortalCatalogCard } from "@shared/portal/PortalCatalogCard";

export const Route = createFileRoute("/portal/_app/catalog")({ component: PortalCatalogPage });

// Catálogo dentro del shell del portal (núcleo, igual para todo tenant). Datos por host vía RPC público;
// nada de redirect al landing. Grilla app-native 2 columnas; pedir sin salir del portal.
function PortalCatalogPage() {
  const { t } = useI18n();
  const { items, state, hasMore, loadMore } = useLandingCatalog(null, "all");
  return (
    <div className="space-y-4">
      <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-foreground">
        <ShoppingBag className="h-6 w-6 text-primary" /> {t("pCatalog")}
      </h1>
      {state.status === "error" && <p className="text-sm text-muted-foreground">{t("pCatalogError")}</p>}
      {state.status === "loading" && items.length === 0
        ? <p className="text-sm text-muted-foreground">{t("pLoading")}</p>
        : items.length === 0
          ? <p className="text-sm text-muted-foreground">{t("pComingSoon")}</p>
          : <div className="grid grid-cols-2 gap-3">{items.map((it) => <PortalCatalogCard key={it.id} item={it} />)}</div>}
      {hasMore && <button type="button" onClick={loadMore} className="w-full rounded-xl border border-border bg-card py-2.5 text-sm font-bold text-foreground">{t("pLoadMore")}</button>}
    </div>
  );
}
