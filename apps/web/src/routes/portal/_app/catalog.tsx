import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ShoppingBag } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { isReady } from "@shared/types/fetch-state.types";
import { useLandingHome } from "@landing-public/presentation/useLandingHome.hook";
import { useLandingCatalog } from "@landing-public/presentation/useLandingCatalog.hook";
import { categoryIcon } from "@landing-public/utils/category-icon";
import { PortalCatalogCard } from "@shared/portal/PortalCatalogCard";

export const Route = createFileRoute("/portal/_app/catalog")({ component: PortalCatalogPage });

// Catálogo dentro del shell del portal (núcleo, igual para todo tenant). Chips = categorías reales del tenant
// (sin "Todas": sin chip activo se muestran todas; clic filtra, clic de nuevo vuelve a todas). Datos por host.
function PortalCatalogPage() {
  const { t } = useI18n();
  const home = useLandingHome();
  const [cat, setCat] = useState<string | null>(null);
  const { items, state, hasMore, loadMore } = useLandingCatalog(cat, "all");
  const cats = isReady(home) ? home.data.categories : [];
  return (
    <div className="space-y-4">
      <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-foreground">
        <ShoppingBag className="h-6 w-6 text-primary" /> {t("pCatalog")}
      </h1>
      {cats.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {cats.map((c) => {
            const Icon = categoryIcon(c.icon_name);
            const on = cat === c.slug;
            return (
              <button key={c.id} type="button" onClick={() => setCat(on ? null : c.slug)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"}`}>
                <Icon className="h-4 w-4" /> {c.name}
              </button>);
          })}
        </div>
      )}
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
