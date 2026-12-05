import type { NavSub } from "@shared/support/support-nav-types";

// Página CLIENTES (/customers): acciones (nuevo/segmentos/exportar), filtros+búsqueda y la ficha del
// cliente (estado de cuenta/actividad). Guía por texto; gate por permiso "customers" (view).
export const CLIENTES_SUBS: NavSub[] = [
  { key: "clNew", to: "/customers", mod: "customers", parent: "navClientes", hint: "subClNew" },
  { key: "clSegments", to: "/customers", mod: "customers", parent: "navClientes", hint: "subClSegments" },
  { key: "exportClientsPdf", to: "/customers", mod: "customers", parent: "navClientes", hint: "subClExport" },
  { key: "clFilters", to: "/customers", mod: "customers", parent: "navClientes", hint: "subClFilters" },
  { key: "clStatement", to: "/customers", mod: "customers", parent: "navClientes", hint: "subClStatement" },
  { key: "clWa", to: "/customers", mod: "customers", parent: "navClientes", hint: "subClWa" },
  { key: "clSchedule", to: "/customers", mod: "customers", parent: "navClientes", hint: "subClSchedule" },
  { key: "clActivity", to: "/customers", mod: "customers", parent: "navClientes", hint: "subClActivity" },
];

export const CLIENTES_SYNONYMS: Partial<Record<string, string[]>> = {
  clNew: ["nuevo cliente", "agregar cliente", "crear cliente", "registrar cliente"], clSegments: ["segmento", "segmentos", "grupo de clientes", "etiqueta cliente"],
  exportClientsPdf: ["exportar clientes", "descargar clientes", "pdf clientes", "lista de clientes"], clFilters: ["filtrar clientes", "buscar cliente", "clientes con deuda", "clientes activos", "clientes inactivos"],
  clStatement: ["estado de cuenta", "ficha del cliente", "cuanto me debe", "historial cliente"], clWa: ["whatsapp cliente", "enviar whatsapp", "mandar estado de cuenta"],
  clSchedule: ["agendar servicio", "agendar cliente", "cita cliente", "programar servicio"], clActivity: ["actividad cliente", "timeline cliente", "movimientos cliente"],
};
