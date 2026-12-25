import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { PaymentMethodsSection } from "@landing/presentation/PaymentMethodsSection";

// Gestión de métodos de pago "desde adentro del estilo" (composer, Opción A): la misma Section de la ruta, en modal.
export function PaymentMethodsManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-3xl">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("landingPaymentMethods")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="p-4"><PaymentMethodsSection /></div>
    </ScreenModal>
  );
}
