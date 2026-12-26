import { X } from "lucide-react";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { OrderFormsManager } from "@order-forms/presentation/list/OrderFormsManager";

// Gestión de "Formularios" desde adentro del estilo (composer, Opción A): lista + CRUD en modal. El builder de campos
// es full-screen (su diseño natural) → editar/crear navega al builder con `from` = el estilo y VUELVE ahí al cerrar.
export function OrderFormsManageModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const nav = useNavigate();
  const { style } = useParams({ strict: false });
  // Navegar directo al builder (full-screen). NO cerrar el modal a mano: el cleanup de useModalBack haría history.back()
  // y "desharía" esta navegación (te devolvería al estilo). Al cambiar de ruta el modal se desmonta solo y, como el
  // history.state ya es el del builder (no {modal:true}), ese cleanup omite el back(). Ver gotcha useModalBack.
  const openBuilder = (id: string) =>
    void nav({ to: "/settings/landing/order-forms/$formId", params: { formId: id }, search: { from: style } });
  return (
    <ScreenModal onClose={onClose} widthClass="md:max-w-4xl">
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 className="font-display text-lg font-bold text-foreground">{t("landingOrderForms")}</h2>
        <button type="button" onClick={onClose} aria-label={t("cancel")}><X className="h-6 w-6" /></button>
      </div>
      <div className="p-4"><OrderFormsManager onOpen={openBuilder} /></div>
    </ScreenModal>
  );
}
