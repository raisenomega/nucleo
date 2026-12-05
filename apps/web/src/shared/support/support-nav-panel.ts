import type { NavSub } from "@shared/support/support-nav-types";

// Página PANEL (/dashboard): 6 chips de vista (General/Finanzas/Operaciones/Cartera/Inventario/Comercial).
// Las cards son KPIs informativos → se alcanzan vía su chip. Guía por texto (no se toca el código de la página).
export const PANEL_SUBS: NavSub[] = [
  { key: "dashboardGeneral", to: "/dashboard", mod: "dashboard", parent: "panel", hint: "subPanelGeneral" },
  { key: "finance", to: "/dashboard", mod: "income", parent: "panel", hint: "subPanelFinanzas" },
  { key: "operations", to: "/dashboard", mod: "routes", parent: "panel", hint: "subPanelOperaciones" },
  { key: "portfolio", to: "/dashboard", mod: "dashboard", parent: "panel", hint: "subPanelCartera" },
  { key: "inventory", to: "/dashboard", mod: "inventory", parent: "panel", hint: "subPanelInventario" },
  { key: "commercial", to: "/dashboard", mod: "leads", parent: "panel", hint: "subPanelComercial" },
  { key: "panelPeriod", to: "/dashboard", mod: "dashboard", parent: "panel", hint: "subPanelPeriod" },
];

export const PANEL_SYNONYMS: Partial<Record<string, string[]>> = {
  panel: ["panel", "inicio", "home", "tablero", "dashboard", "resumen", "centro de comando"], panelPeriod: ["periodo", "mes", "cambiar mes", "otro mes", "mes anterior"],
  dashboardGeneral: ["general", "resumen general", "vista general"], finance: ["finanzas", "ingresos y gastos", "dinero del panel"],
  operations: ["operaciones", "operacion", "rutas panel", "servicios panel"], portfolio: ["cartera", "deudores", "saldo neto", "por cobrar y pagar"],
  inventory: ["inventario panel", "stock panel"], commercial: ["comercial", "leads panel", "ventas panel", "embudo"],
};
