import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { TestimonialsManager } from "@landing/presentation/TestimonialsManager";

// Gestión de testimonios "desde adentro del estilo" (composer, Opción A): el mismo TestimonialsManager, en modal.
export function TestimonialsManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-3xl">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("swSecTestimonials")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="p-4"><TestimonialsManager /></div>
    </ScreenModal>
  );
}
