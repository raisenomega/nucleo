import { useI18n } from "@shared/i18n";
import { OrderRow } from "@orders/presentation/list/OrderRow";
import type { Order } from "@orders/domain/order.types";

export function OrdersTable({ orders, onOpen }: { orders: Order[]; onOpen: (id: string) => void }) {
  const { t } = useI18n();
  return (
    <table className="hidden w-full text-sm md:table">
      <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
        <th className="p-2">{t("ordColOrder")}</th><th className="p-2">{t("ordColCustomer")}</th>
        <th className="p-2">{t("total")}</th><th className="p-2">{t("status")}</th>
        <th className="p-2">{t("ordColItems")}</th><th className="p-2">{t("ordColDate")}</th></tr></thead>
      <tbody>{orders.map((o) => <OrderRow key={o.id} order={o} onOpen={onOpen} />)}</tbody>
    </table>
  );
}
