import type { NavSub } from "@shared/support/support-nav-types";

// Sección VENTAS Y CRM (4 páginas). LEADS (/leads, gate leads): nuevo, pipeline, seguimientos, ficha.
// MARKETING (/marketing, gate marketing): registrar gasto, lista, presupuesto, métricas. COTIZACIONES
// (/quotes, gate quotes): nueva, ficha, enviar, convertir. FACTURACIÓN (/billing, gate billing): tabs
// Facturas/Cartera/Planes/Suscripciones. Guía por texto; nivel A+.
export const VENTAS_SUBS: NavSub[] = [
  { key: "newLead", to: "/leads", mod: "leads", parent: "leads", hint: "subLeadNew" },
  { key: "leadsPipeline", to: "/leads", mod: "leads", parent: "leads", hint: "subLeadPipeline" },
  { key: "leadFollowups", to: "/leads", mod: "leads", parent: "leads", hint: "subLeadFollowups" },
  { key: "leadDetail", to: "/leads", mod: "leads", parent: "leads", hint: "subLeadDetail" },
  { key: "registerExpense", to: "/marketing", mod: "marketing", parent: "marketing", hint: "subMktRegister" },
  { key: "mExpenseList", to: "/marketing", mod: "marketing", parent: "marketing", hint: "subMktList" },
  { key: "mktBudget", to: "/marketing", mod: "marketing", parent: "marketing", hint: "subMktBudget" },
  { key: "mktMetrics", to: "/marketing", mod: "marketing", parent: "marketing", hint: "subMktMetrics" },
  { key: "newQuote", to: "/quotes", mod: "quotes", parent: "quotes", hint: "subQuoteNew" },
  { key: "quoteDetail", to: "/quotes", mod: "quotes", parent: "quotes", hint: "subQuoteDetail" },
  { key: "quoteSend", to: "/quotes", mod: "quotes", parent: "quotes", hint: "subQuoteSend" },
  { key: "quoteConvert", to: "/quotes", mod: "quotes", parent: "quotes", hint: "subQuoteConvert" },
  { key: "invoice", to: "/billing", mod: "billing", parent: "billing", hint: "subBillInvoices" },
  { key: "billReceivables", to: "/billing", mod: "billing", parent: "billing", hint: "subBillReceivables" },
  { key: "recurringPlans", to: "/billing", mod: "billing", parent: "billing", hint: "subBillPlans" },
  { key: "subsTab", to: "/billing", mod: "billing", parent: "billing", hint: "subBillSubs" },
];

export const VENTAS_SYNONYMS: Partial<Record<string, string[]>> = {
  newLead: ["nuevo lead", "nuevo prospecto", "agregar lead", "crear lead", "registrar prospecto"], leadsPipeline: ["pipeline", "tablero de leads", "embudo de ventas", "kanban leads", "etapa lead"],
  leadFollowups: ["seguimiento", "seguimientos", "contactar lead", "pendientes leads"], leadDetail: ["ficha de lead", "ver lead", "editar lead", "duplicar lead", "archivar lead"],
  registerExpense: ["registrar gasto marketing", "gasto de marketing", "inversion marketing", "anotar gasto campana"], mExpenseList: ["gastos de marketing", "lista de gastos marketing"],
  mktBudget: ["presupuesto marketing", "presupuesto por canal", "canal marketing"], mktMetrics: ["metricas marketing", "roi marketing", "retorno marketing", "grafica marketing"],
  newQuote: ["nueva cotizacion", "crear cotizacion", "cotizar", "presupuesto cliente"], quoteDetail: ["ver cotizacion", "ficha cotizacion", "editar cotizacion"],
  quoteSend: ["enviar cotizacion", "mandar cotizacion", "cotizacion al cliente"], quoteConvert: ["convertir cotizacion", "cotizacion a factura", "cotizacion a orden", "aceptar cotizacion"],
  invoice: ["factura", "facturas", "crear factura", "emitir factura"], billReceivables: ["cartera", "cuentas por cobrar billing", "lo que me deben"],
  recurringPlans: ["planes recurrentes", "plan recurrente", "cobro recurrente", "plan de cobro"], subsTab: ["suscripciones", "suscripcion cliente", "membresias"],
};
