import type { NavSub } from "@shared/support/support-nav-types";

// Páginas de LECTURA DE DATOS. Analítica de la landing (/settings/landing/analytics, gate settings): KPIs +
// visitas/día + top páginas + fuentes + visibilidad en IA; selector 7/30/90 días. Reportes (/reports, gate
// reports): 4 pilares (ventas/empleados/financiero/marketing) por período (mes/3m/6m/año) + exportar PDF.
// Sophia explica cómo funcionan y cómo leer cada métrica (UI de analytics es literal → labels nuevos).
export const DATOS_SUBS: NavSub[] = [
  { key: "anKpis", to: "/settings/landing/analytics", mod: "settings", parent: "landingAnalytics", hint: "subAnKpis" },
  { key: "anPeriod", to: "/settings/landing/analytics", mod: "settings", parent: "landingAnalytics", hint: "subAnPeriod" },
  { key: "anByDay", to: "/settings/landing/analytics", mod: "settings", parent: "landingAnalytics", hint: "subAnByDay" },
  { key: "anTopPages", to: "/settings/landing/analytics", mod: "settings", parent: "landingAnalytics", hint: "subAnTopPages" },
  { key: "anSources", to: "/settings/landing/analytics", mod: "settings", parent: "landingAnalytics", hint: "subAnSources" },
  { key: "anAi", to: "/settings/landing/analytics", mod: "settings", parent: "landingAnalytics", hint: "subAnAi" },
  { key: "pillarSales", to: "/reports", mod: "reports", parent: "reports", hint: "subRepSales" },
  { key: "pillarEmployees", to: "/reports", mod: "reports", parent: "reports", hint: "subRepEmployees" },
  { key: "pillarFinancial", to: "/reports", mod: "reports", parent: "reports", hint: "subRepFinancial" },
  { key: "pillarMarketing", to: "/reports", mod: "reports", parent: "reports", hint: "subRepMarketing" },
  { key: "repPeriod", to: "/reports", mod: "reports", parent: "reports", hint: "subRepPeriod" },
  { key: "exportPdf", to: "/reports", mod: "reports", parent: "reports", hint: "subRepExport" },
];

export const DATOS_SYNONYMS: Partial<Record<string, string[]>> = {
  anKpis: ["analitica", "analytics", "visitas visitantes sesiones conversiones", "metricas de la web", "kpis de la landing"],
  anPeriod: ["rango de fechas analytics", "7 30 90 dias", "periodo de analytics"],
  anByDay: ["visitas por dia", "grafica de visitas", "trafico diario"],
  anTopPages: ["top paginas", "paginas mas vistas", "paginas populares"],
  anSources: ["fuentes de trafico", "de donde vienen las visitas", "canales"],
  anAi: ["visibilidad en ia", "trafico desde ia", "te citan en chatgpt", "crawlers de ia"],
  pillarSales: ["reporte de ventas", "pilar ventas"],
  pillarEmployees: ["reporte de empleados", "pilar empleados", "reporte de personal"],
  pillarFinancial: ["reporte financiero", "pilar financiero", "finanzas del negocio"],
  pillarMarketing: ["reporte de marketing", "pilar marketing"],
  repPeriod: ["periodo del reporte", "mes trimestre semestre año", "rango del reporte"],
  exportPdf: ["exportar reporte", "descargar pdf del reporte", "pdf del reporte"],
};
