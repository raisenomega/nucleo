import type { NavSub } from "@shared/support/support-nav-types";

// Página ÓRDENES WEB (/orders): lista (filtros estado/fecha/búsqueda, exportar) → detalle de la orden
// (/orders/$orderId, página con acciones en modales). Guía por texto; gate por permiso "orders".
// El detalle necesita id → no se enlaza directo: se guía "abre una orden y ahí...". Nivel A+.
export const ORDERS_SUBS: NavSub[] = [
  { key: "ordFilters", to: "/orders", mod: "orders", parent: "navOrdersWeb", hint: "subOrdFilters" },
  { key: "ordExport", to: "/orders", mod: "orders", parent: "navOrdersWeb", hint: "subOrdExport" },
  { key: "ordDetail", to: "/orders", mod: "orders", parent: "navOrdersWeb", hint: "subOrdDetail" },
  { key: "ordActionChangeStatus", to: "/orders", mod: "orders", parent: "navOrdersWeb", hint: "subOrdStatus" },
  { key: "ordActionConfirm", to: "/orders", mod: "orders", parent: "navOrdersWeb", hint: "subOrdConfirm" },
  { key: "ordActionReport", to: "/orders", mod: "orders", parent: "navOrdersWeb", hint: "subOrdReport" },
];

export const ORDERS_SYNONYMS: Partial<Record<string, string[]>> = {
  ordFilters: ["filtrar ordenes", "estado orden", "ordenes pendientes", "ordenes pagadas", "fecha orden"], ordExport: ["exportar ordenes", "descargar ordenes", "pdf ordenes", "lista de ordenes"],
  ordDetail: ["detalle de orden", "ver orden", "abrir orden", "ficha de orden", "items de la orden"], ordActionChangeStatus: ["cambiar estado", "estado de orden", "marcar enviado", "marcar entregado", "procesar orden"],
  ordActionConfirm: ["confirmar orden", "confirmar pago", "aprobar orden", "crear factura orden"], ordActionReport: ["reportar orden", "no recibido", "problema con orden", "reclamo orden"],
};
