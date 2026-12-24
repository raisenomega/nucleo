import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { CategoriesManager } from "@landing/presentation/CategoriesManager";

// Gestión de categorías "desde adentro del estilo" (composer, Opción A): el mismo CategoriesManager, en modal.
export function CategoriesManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-3xl">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("swSecCategories")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="p-4"><CategoriesManager /></div>
    </ScreenModal>
  );
}
