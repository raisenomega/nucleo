import type { NavSub } from "@shared/support/support-nav-types";

// CONFIGURACIÓN · General — los switches que MOLDEAN la app según el tipo de negocio (/settings, pestaña
// General, gate settings = solo CEO). AdminSettingsTab (fiscales) + GlToggleCard (partida doble + base) +
// CostingMethodCard (FIFO/promedio) + GpsRealtimeToggleCard (flota) + FulfillmentToggleCard (órdenes→entregas).
const TO = "/settings", MOD = "settings", P = "generalSettings" as const;
export const CFG_OPERATIVA_SUBS: NavSub[] = [
  { key: "retentionPct", to: TO, mod: MOD, parent: P, hint: "subCfgRetention" },
  { key: "orderPrefix", to: TO, mod: MOD, parent: P, hint: "subCfgOrderPrefix" },
  { key: "fiscalCountry", to: TO, mod: MOD, parent: P, hint: "subCfgFiscalCountry" },
  { key: "doubleEntryAccounting", to: TO, mod: MOD, parent: P, hint: "subCfgGlEnable" },
  { key: "accountingBasis", to: TO, mod: MOD, parent: P, hint: "subCfgBasis" },
  { key: "costingMethod", to: TO, mod: MOD, parent: P, hint: "subCfgCosting" },
  { key: "gpsRealtime", to: TO, mod: MOD, parent: P, hint: "subCfgGps" },
  { key: "fulfillmentTitle", to: TO, mod: MOD, parent: P, hint: "subCfgFulfillment" },
];

export const CFG_OPERATIVA_SYNONYMS: Partial<Record<string, string[]>> = {
  retentionPct: ["retencion", "porcentaje de retencion", "retencion fiscal", "retener impuesto"],
  orderPrefix: ["prefijo de orden", "numeracion de folios", "prefijo de factura", "folios"],
  fiscalCountry: ["pais fiscal", "cambiar de pais", "regimen fiscal", "pr do mx co"],
  doubleEntryAccounting: ["activar contabilidad", "partida doble", "libro mayor", "asientos contables", "plan de cuentas", "activar gl"],
  accountingBasis: ["base contable", "efectivo o devengado", "cash accrual", "cuando se reconoce la venta"],
  costingMethod: ["metodo de costeo", "fifo", "promedio ponderado", "costo de ventas", "cogs", "capas de costo"],
  gpsRealtime: ["gps en vivo", "rastreo de flota", "mapa en tiempo real", "monitoreo premium", "ubicacion de vehiculos"],
  fulfillmentTitle: ["fulfillment", "ordenes de venta", "entregas", "conduce", "factura directa", "reservar stock", "despacho"],
};
