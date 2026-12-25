import { useState } from "react";
import { X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { ServicePagesManager } from "@landing/presentation/service-pages-admin/ServicePagesManager";
import { ServicePageEditor } from "@landing/presentation/service-pages-admin/ServicePageEditor";

// Gestión de "Páginas de servicios" desde adentro del estilo (composer, Opción A). Una sola ventana que alterna
// lista ↔ editor SIN navegar (no te saca del composer): editar abre el editor en la misma vista; "volver" vuelve a la lista.
export function ServicePagesManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [editingId, setEditingId] = useState<string | null>(null);
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-4xl">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("swSecServicePages")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="p-4">
        {editingId
          ? <ServicePageEditor id={editingId} onBack={() => setEditingId(null)} />
          : <ServicePagesManager onEdit={setEditingId} />}
      </div>
    </ScreenModal>
  );
}
