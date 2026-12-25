import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { LegalManager } from "@landing/presentation/legal/LegalManager";

// Gestión de políticas legales "desde adentro del estilo" (composer). LegalManager es reusable; editores inline.
export function LegalManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-3xl">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("landingLegal")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="p-4"><LegalManager /></div>
    </ScreenModal>
  );
}
