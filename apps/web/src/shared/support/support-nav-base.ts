// Sinónimos base (es+en, sin acentos) de las páginas DERIVADAS del sidebar: cómo lo diría el usuario.
// Las piezas internas por página viven en sus archivos de área (support-nav-<area>.ts).
export const BASE_SYNONYMS: Partial<Record<string, string[]>> = {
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
