import type { NavSub } from "@shared/support/support-nav-types";

// Sección OPERACIONES (4 páginas). RUTAS (/routes, gate routes): nueva, por día, historial. AGENDA
// (/agenda, gate settings): nueva cita, configuración, servicio reservable. ACTIVOS (/assets, gate assets):
// nuevo, reporte PDF, filtros. GPS (/gps, gate assets): mapa de flota, lista, geocercas, dispositivos.
export const OPERACIONES_SUBS: NavSub[] = [
  { key: "newRoute", to: "/routes", mod: "routes", parent: "routes", hint: "subRouteNew" },
  { key: "rhByDay", to: "/routes", mod: "routes", parent: "routes", hint: "subRouteDay" },
  { key: "routeHistory", to: "/routes", mod: "routes", parent: "routes", hint: "subRouteHistory" },
  { key: "agendaNewAppointment", to: "/agenda", mod: "settings", parent: "agenda", hint: "subAgendaNew" },
  { key: "agendaConfig", to: "/agenda", mod: "settings", parent: "agenda", hint: "subAgendaConfig" },
  { key: "agendaNewService", to: "/agenda", mod: "settings", parent: "agenda", hint: "subAgendaService" },
  { key: "newAsset", to: "/assets", mod: "assets", parent: "assets", hint: "subAssetNew" },
  { key: "assetReport", to: "/assets", mod: "assets", parent: "assets", hint: "subAssetReport" },
  { key: "assetFilters", to: "/assets", mod: "assets", parent: "assets", hint: "subAssetFilters" },
  { key: "fleetMap", to: "/gps", mod: "assets", parent: "gps", hint: "subGpsMap" },
  { key: "unitsList", to: "/gps", mod: "assets", parent: "gps", hint: "subGpsList" },
  { key: "geofences", to: "/gps", mod: "assets", parent: "gps", hint: "subGpsFences" },
  { key: "devices", to: "/gps", mod: "assets", parent: "gps", hint: "subGpsDevices" },
];

export const OPERACIONES_SYNONYMS: Partial<Record<string, string[]>> = {
  newRoute: ["nueva ruta", "crear ruta", "agregar ruta", "planificar ruta"], rhByDay: ["ruta del dia", "rutas de hoy", "por dia"], routeHistory: ["historial de rutas", "rutas pasadas", "historial ruta"],
  agendaNewAppointment: ["nueva cita", "agendar cita", "crear cita", "reservar cita"], agendaConfig: ["configurar agenda", "disponibilidad", "bloqueos", "servicios reservables", "horario"], agendaNewService: ["nuevo servicio reservable", "servicio de agenda", "servicio reservable"],
  newAsset: ["nuevo activo", "agregar vehiculo", "nuevo vehiculo", "registrar activo", "flota"], assetReport: ["reporte de activos", "reporte flota", "pdf activos"], assetFilters: ["filtrar activos", "estado del vehiculo", "buscar activo", "mantenimiento"],
  fleetMap: ["mapa de flota", "mapa gps", "ubicacion flota", "mapa vehiculos"], unitsList: ["lista de unidades", "unidades gps", "vehiculos gps"], geofences: ["geocerca", "geocercas", "zona permitida", "cerca virtual"], devices: ["dispositivos gps", "equipos gps", "rastreadores"],
};
