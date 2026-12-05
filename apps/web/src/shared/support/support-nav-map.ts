import type { TranslationKey } from "@shared/i18n";
import {
  PINNED_ITEMS, SECTIONS, ACCOUNTING_SECTION, LANDING_SECTION, CAMPAIGNS_SECTION,
  ANALYTICS_SECTION, REPORTS_SECTION, HR_SECTION, MANAGEMENT_SECTION, REDES_SECTION, type NavItem,
} from "@shared/components/sidebar.nav";

// Mapa de navegación de Sophia: se DERIVA del sidebar real (si cambia una ruta, cambia la guía).
// Cada destino = etiqueta i18n + ruta + módulo (permiso) + grupo i18n ("cómo llegar" = grupo → ítem).
export type NavDest = { key: TranslationKey; to: NonNullable<NavItem["to"]>; mod?: string; group: TranslationKey };

const SECTION_LIST = [...SECTIONS, ACCOUNTING_SECTION, LANDING_SECTION, CAMPAIGNS_SECTION,
  ANALYTICS_SECTION, REPORTS_SECTION, HR_SECTION, MANAGEMENT_SECTION, REDES_SECTION];

// Páginas tope que NO viven en sidebar.nav.ts (links fijos en Sidebar.tsx) → se listan a mano.
const TOP_DESTS: NavDest[] = [{ key: "panel", to: "/dashboard", mod: "dashboard", group: "menu" },
  { key: "agentes", to: "/agentes", group: "menu" }];

export const NAV_DESTS: NavDest[] = [
  ...TOP_DESTS,
  ...PINNED_ITEMS.flatMap((i) => (i.to ? [{ key: i.key, to: i.to, mod: i.mod, group: "menu" as TranslationKey }] : [])),
  ...SECTION_LIST.flatMap((s) => s.items.flatMap((i) => (i.to ? [{ key: i.key, to: i.to, mod: i.mod, group: s.title }] : []))),
];

// Destinos DENTRO de una página (chips/tabs/cards sin URL propia): Sophia navega a la página (to) y
// el texto indica el paso (hint); parent = página contenedora (para el "cómo llegar"). Se cura por página.
export type NavSub = { key: TranslationKey; to: NavDest["to"]; mod?: string; parent: TranslationKey; hint: TranslationKey };

export const NAV_SUBS: NavSub[] = [
  { key: "dashboardGeneral", to: "/dashboard", mod: "dashboard", parent: "panel", hint: "subPanelGeneral" },
  { key: "finance", to: "/dashboard", mod: "income", parent: "panel", hint: "subPanelFinanzas" },
  { key: "operations", to: "/dashboard", mod: "routes", parent: "panel", hint: "subPanelOperaciones" },
  { key: "portfolio", to: "/dashboard", mod: "dashboard", parent: "panel", hint: "subPanelCartera" },
  { key: "inventory", to: "/dashboard", mod: "inventory", parent: "panel", hint: "subPanelInventario" },
  { key: "commercial", to: "/dashboard", mod: "leads", parent: "panel", hint: "subPanelComercial" },
  { key: "agBoard", to: "/agentes", parent: "agentes", hint: "subAgBoard" },
  { key: "agNewChat", to: "/agentes", parent: "agentes", hint: "subAgNewChat" },
  { key: "agCtxContext", to: "/agentes", parent: "agentes", hint: "subAgContext" },
  { key: "agCtxApprovals", to: "/agentes", parent: "agentes", hint: "subAgApprovals" },
  { key: "agFormats", to: "/agentes", parent: "agentes", hint: "subAgFormats" },
  { key: "viewAgentCatalog", to: "/agentes", parent: "agentes", hint: "subAgCatalog" },
];

// Sinónimos de búsqueda (es+en, sin acentos) por clave de ítem. Las etiquetas ya cubren lo obvio;
// esto suma cómo lo diría el usuario. Se enriquece por fases; todas las páginas ya son buscables por label.
export const NAV_SYNONYMS: Partial<Record<string, string[]>> = {
  panel: ["panel", "inicio", "home", "tablero", "dashboard", "resumen", "centro de comando"],
  dashboardGeneral: ["general", "resumen general", "vista general"], finance: ["finanzas", "ingresos y gastos", "dinero del panel"],
  operations: ["operaciones", "operacion", "rutas panel", "servicios panel"], portfolio: ["cartera", "deudores", "saldo neto", "por cobrar y pagar"],
  inventory: ["inventario panel", "stock panel"], commercial: ["comercial", "leads panel", "ventas panel", "embudo"],
  agentes: ["agente", "agentes", "asistente", "ia", "inteligencia artificial", "chat agente"], viewAgentCatalog: ["catalogo", "catalogo de agentes", "activar agente", "agregar agente", "contratar agente", "marketplace", "precio agentes"],
  agBoard: ["mesa colectiva", "pizarron", "colaboracion", "a2a", "agentes juntos", "collective board"], agNewChat: ["nuevo chat", "nueva conversacion", "empezar chat agente"],
  agCtxContext: ["contexto", "que ve el agente"], agCtxApprovals: ["aprobaciones", "cola de aprobaciones", "aprobar accion"], agFormats: ["formato", "formatos", "grafica", "tabla", "reporte agente", "salida"],
  navClientes: ["cliente", "clientes", "customer"], navOrdersWeb: ["orden", "ordenes", "pedido", "pedidos", "orden web"],
  myRoute: ["mi ruta"], myPortal: ["mi portal", "portal empleado"],
  leads: ["prospecto", "prospectos", "lead", "oportunidad"], marketing: ["campana", "marketing", "publicidad"],
  quotes: ["cotizar", "cotizacion", "presupuesto", "quote"], billing: ["facturar", "factura", "facturacion", "cobro recurrente", "suscripcion"],
  routes: ["ruta", "rutas"], agenda: ["agenda", "cita", "citas", "calendario", "reserva"], assets: ["activo", "activos", "vehiculo", "flota"], gps: ["gps", "ubicacion", "rastreo", "mapa"],
  inventoryItems: ["inventario", "producto", "productos", "stock", "articulo"], suppliers: ["proveedor", "proveedores"], purchaseOrders: ["orden de compra", "compra", "po"], cyclicCount: ["conteo", "conteo ciclico", "contar inventario"],
  income: ["ingreso", "ingresos", "venta", "ventas", "dinero que entra"], expenses: ["gasto", "gastos", "pago", "pagos"], recurringExpenses: ["gasto recurrente", "recurrente"], extraordinary: ["extraordinario", "gasto extraordinario"], reconciliation: ["conciliacion", "conciliar", "banco"],
  chartOfAccounts: ["catalogo de cuentas", "plan de cuentas"], generalLedger: ["libro mayor", "diario", "asientos"], accountsReceivable: ["cuenta por cobrar", "cobrar", "cxc", "por cobrar"], accountsPayable: ["cuenta por pagar", "pagar", "cxp", "por pagar"],
  incomeStatement: ["estado de resultados", "ganancias y perdidas", "p&l"], balanceSheet: ["balance", "balance general"], cashFlow: ["flujo de caja", "flujo de efectivo", "cash flow"], periodClose: ["cierre", "cierre de periodo", "cierre contable"],
  recruitment: ["reclutamiento", "contratar", "vacante", "candidato"], onboarding: ["onboarding", "induccion"], team: ["equipo", "empleado", "empleados", "personal", "staff"], attendance: ["asistencia", "ponchar", "entrada salida", "reloj"],
  leave: ["vacaciones", "permiso", "ausencia", "licencia"], payroll: ["nomina", "salario", "pago empleados"], evaluations: ["evaluacion", "desempeno"], training: ["capacitacion", "entrenamiento", "curso", "cursos"], observations: ["observacion", "nota empleado"],
  support: ["soporte interno", "ticket interno"], notifications: ["notificacion", "notificaciones", "alertas", "campana"],
  documents: ["documento", "documentos", "archivo", "archivos"], officialForms: ["formulario", "formularios", "planilla"], reports: ["reporte", "reportes", "informe"],
  redesCorreoCorp: ["correo", "email", "correo corporativo"], redesGoogleWs: ["google", "google workspace", "drive"],
  landingSiteSettings: ["sitio", "landing", "pagina web", "web"], products: ["producto landing", "catalogo web"], services: ["servicio", "servicios"], packages: ["paquete", "paquetes"],
  testimonials: ["testimonio", "testimonios"], faqs: ["faq", "preguntas frecuentes"], landingCoupons: ["cupon", "cupones", "descuento"], landingPaymentMethods: ["metodo de pago", "pagos landing"], landingCampaigns: ["campana web"], landingAnalytics: ["analytics", "metricas", "estadisticas"],
};
