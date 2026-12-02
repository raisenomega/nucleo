import { supabaseOrdersRepository } from "@orders/infrastructure/supabase-orders.repository";
import { orderDoc } from "@orders/presentation/pdf/order-pdf";
import type { Order, OrderFilters } from "@orders/domain/order.types";
import type { NucleoDocSource } from "./nucleo-doc.types";

const ALL: OrderFilters = { status: [], from: "", to: "", q: "" }; // status [] = órdenes activas (default del repo)
const name = (o: Order) => `${o.orderNumber ?? o.id.slice(0, 8)} · ${o.customerName}`;

// Fuente adjuntable: Orden. Lista las órdenes activas y arma su PDF al vuelo (reusa orderDoc).
export const orderDocSource: NucleoDocSource = {
  key: "order",
  label: (es) => (es ? "Orden" : "Order"),
  dept: (es) => (es ? "Órdenes" : "Orders"),
  async list() {
    const { items } = await supabaseOrdersRepository.list(ALL, 0, 100);
    return items.map((o) => ({ id: o.id, label: name(o), amount: o.total, date: o.createdAt }));
  },
  async build(id, brand, t) {
    const o = await supabaseOrdersRepository.get(id);
    if (!o) return null;
    return { element: await orderDoc(o, brand, t), filename: `${o.orderNumber ?? "orden"}.pdf` };
  },
};
