import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";

// Visor de imagen en grande, centrado en pantalla (lightbox). Clic en el fondo o la X cierra.
export function HelpImageLightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <div role="dialog" aria-modal="true" onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4">
      <button type="button" aria-label={t("close")} onClick={onClose}
        className="absolute right-4 top-4 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"><X className="h-5 w-5" /></button>
      <img src={src} alt={alt} onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain shadow-xl" />
    </div>
  );
}
