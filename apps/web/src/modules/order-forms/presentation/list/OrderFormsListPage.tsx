import { useI18n } from "@shared/i18n";
import { OrderFormsManager } from "@order-forms/presentation/list/OrderFormsManager";

// Ruta /settings/landing/order-forms: cáscara fina sobre OrderFormsManager (misma lógica que usa el composer por-estilo).
export function OrderFormsListPage() {
  const { t } = useI18n();
  return (
    <div className="space-y-4 p-4 md:p-8">
      <OrderFormsManager heading={<h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("landingOrderForms")}</h1>} />
    </div>
  );
}
