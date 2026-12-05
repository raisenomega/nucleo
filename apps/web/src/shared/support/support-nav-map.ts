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

export const NAV_DESTS: NavDest[] = [
  ...PINNED_ITEMS.flatMap((i) => (i.to ? [{ key: i.key, to: i.to, mod: i.mod, group: "menu" as TranslationKey }] : [])),
  ...SECTION_LIST.flatMap((s) => s.items.flatMap((i) => (i.to ? [{ key: i.key, to: i.to, mod: i.mod, group: s.title }] : []))),
];

// Sinónimos de búsqueda (es+en, sin acentos) por clave de ítem. Las etiquetas ya cubren lo obvio;
// esto suma cómo lo diría el usuario. Se enriquece por fases; todas las páginas ya son buscables por label.
export const NAV_SYNONYMS: Partial<Record<string, string[]>> = {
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
