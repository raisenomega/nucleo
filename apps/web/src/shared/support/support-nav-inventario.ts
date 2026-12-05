import type { NavSub } from "@shared/support/support-nav-types";

// Sección INVENTARIO (4 páginas, gate inventory). INVENTARIO (/inventory): nuevo artículo, escanear código,
// almacenes, unidades de medida, reporte. PROVEEDORES (/inventory/suppliers). ÓRDENES DE COMPRA
// (/inventory/purchase-orders): nueva, recibir. CONTEOS (/inventory/counts): crear, aplicar ajuste.
export const INVENTARIO_SUBS: NavSub[] = [
  { key: "newItem", to: "/inventory", mod: "inventory", parent: "inventoryItems", hint: "subInvNew" },
  { key: "scanBarcode", to: "/inventory", mod: "inventory", parent: "inventoryItems", hint: "subInvScan" },
  { key: "warehouses", to: "/inventory", mod: "inventory", parent: "inventoryItems", hint: "subInvWarehouses" },
  { key: "manageUnits", to: "/inventory", mod: "inventory", parent: "inventoryItems", hint: "subInvUnits" },
  { key: "inventoryReport", to: "/inventory", mod: "inventory", parent: "inventoryItems", hint: "subInvReport" },
  { key: "supNew", to: "/inventory/suppliers", mod: "inventory", parent: "suppliers", hint: "subSupNew" },
  { key: "poNew", to: "/inventory/purchase-orders", mod: "inventory", parent: "purchaseOrders", hint: "subPoNew" },
  { key: "poReceive", to: "/inventory/purchase-orders", mod: "inventory", parent: "purchaseOrders", hint: "subPoReceive" },
  { key: "createCount", to: "/inventory/counts", mod: "inventory", parent: "cyclicCount", hint: "subCountNew" },
  { key: "countApply", to: "/inventory/counts", mod: "inventory", parent: "cyclicCount", hint: "subCountApply" },
];

export const INVENTARIO_SYNONYMS: Partial<Record<string, string[]>> = {
  newItem: ["nuevo articulo", "nuevo producto", "agregar producto", "crear item", "alta de producto"], scanBarcode: ["escanear", "codigo de barras", "escanear producto", "lector"],
  warehouses: ["almacen", "almacenes", "bodega", "ubicaciones"], manageUnits: ["unidad de medida", "unidades", "uom", "medida"], inventoryReport: ["reporte de inventario", "pdf inventario", "reporte stock"],
  supNew: ["nuevo proveedor", "agregar proveedor", "proveedores", "crear proveedor"], poNew: ["nueva orden de compra", "crear orden de compra", "oc", "comprar a proveedor"],
  poReceive: ["recibir mercancia", "recepcion de compra", "entrada de compra", "recibir orden"], createCount: ["nuevo conteo", "crear conteo", "conteo ciclico", "contar inventario"], countApply: ["aplicar conteo", "ajuste de inventario", "aplicar ajuste", "cuadrar stock"],
};
