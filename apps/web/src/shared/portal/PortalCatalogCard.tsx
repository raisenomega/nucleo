import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { OrderModal } from "@orders-public/presentation/OrderModal";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import type { CatalogItem } from "@landing-public/domain/landing-catalog.types";

// Card de catálogo dentro del portal (look app-native). Tocar → OrderModal: pedir sin salir del portal.
export function PortalCatalogCard({ item }: { item: CatalogItem }) {
  const { t } = useI18n();
  const [order, setOrder] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOrder(true)} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition active:scale-[0.98]">
        <div className="relative flex aspect-square w-full items-center justify-center bg-secondary">
          {item.primary_image_url
            ? <img src={item.primary_image_url} alt="" className="h-full w-full object-cover" />
            : <ShoppingBag className="h-8 w-8 text-muted-foreground" />}
          {item.badge_label && <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">{item.badge_label}</span>}
        </div>
        <div className="p-3">
          <p className="line-clamp-2 text-sm font-bold text-foreground">{item.name}</p>
          {item.price != null && <p className="mt-1 text-base font-bold text-foreground">{formatCurrency(item.price)}</p>}
          <p className="mt-0.5 text-xs font-medium text-primary">{t("pAvailable")}</p>
        </div>
      </button>
      {order && <OrderModal item={{ kind: item.kind, id: item.id, name: item.name, basePrice: item.price ?? 0 }} onClose={() => setOrder(false)} />}
    </>
  );
}
