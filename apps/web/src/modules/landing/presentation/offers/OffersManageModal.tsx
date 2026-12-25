import { useState } from "react";
import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { OffersManager } from "@landing/presentation/offers/OffersManager";
import { PortalPromoEditor } from "@landing/presentation/offers/PortalPromoEditor";

// Gestión de ofertas "desde adentro del estilo" (composer). 2 pestañas por audiencia:
// Landing = chip público (tenant_landing_offers) · Portal = banner del portal del cliente (config.promo_offer).
export function OffersManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<"landing" | "portal">("landing");
  const tabCls = (on: boolean) => `rounded-lg px-3 py-1.5 text-sm font-bold ${on ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`;
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-3xl">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("landingOffers")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="flex gap-2 border-b border-border px-4 py-2">
        <button type="button" onClick={() => setTab("landing")} className={tabCls(tab === "landing")}>{t("swOffersTabLanding")}</button>
        <button type="button" onClick={() => setTab("portal")} className={tabCls(tab === "portal")}>{t("swOffersTabPortal")}</button>
      </div>
      <div className="p-4">{tab === "landing" ? <OffersManager /> : <PortalPromoEditor />}</div>
    </ScreenModal>
  );
}
