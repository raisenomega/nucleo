import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { OffersManager } from "@landing/presentation/offers/OffersManager";

// Gestión de ofertas de la landing "desde adentro del estilo" (composer, Opción A). R-A10b añadirá pestaña Portal.
export function OffersManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-3xl">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("landingOffers")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="p-4"><OffersManager /></div>
    </ScreenModal>
  );
}
