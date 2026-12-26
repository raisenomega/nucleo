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
  const openBuilder = (id: string) => {
    onClose();
    void nav({ to: "/settings/landing/order-forms/$formId", params: { formId: id }, search: { from: style } });
  };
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
