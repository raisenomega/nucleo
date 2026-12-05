import type { TranslationKey } from "@shared/i18n";
import {
  PINNED_ITEMS, SECTIONS, ACCOUNTING_SECTION, LANDING_SECTION, CAMPAIGNS_SECTION,
  ANALYTICS_SECTION, REPORTS_SECTION, HR_SECTION, MANAGEMENT_SECTION, REDES_SECTION,
} from "@shared/components/sidebar.nav";
import type { NavDest, NavSub } from "@shared/support/support-nav-types";
import { BASE_SYNONYMS } from "@shared/support/support-nav-base";
import { PANEL_SUBS, PANEL_SYNONYMS } from "@shared/support/support-nav-panel";
import { AGENTES_SUBS, AGENTES_SYNONYMS } from "@shared/support/support-nav-agentes";
import { CLIENTES_SUBS, CLIENTES_SYNONYMS } from "@shared/support/support-nav-clientes";
import { ORDERS_SUBS, ORDERS_SYNONYMS } from "@shared/support/support-nav-orders";
import { REDES_SUBS, REDES_SYNONYMS } from "@shared/support/support-nav-redes";
import { VENTAS_SUBS, VENTAS_SYNONYMS } from "@shared/support/support-nav-ventas";
import { OPERACIONES_SUBS, OPERACIONES_SYNONYMS } from "@shared/support/support-nav-operaciones";
import { INVENTARIO_SUBS, INVENTARIO_SYNONYMS } from "@shared/support/support-nav-inventario";
import { FINANZAS_SUBS, FINANZAS_SYNONYMS } from "@shared/support/support-nav-finanzas";
import { CONTABILIDAD_SUBS, CONTABILIDAD_SYNONYMS } from "@shared/support/support-nav-contabilidad";
import { RRHH_SUBS, RRHH_SYNONYMS } from "@shared/support/support-nav-rrhh";
import { LANDING_SITIO_SUBS, LANDING_SITIO_SYNONYMS } from "@shared/support/support-nav-landing-sitio";
import { LANDING_CATALOGO_SUBS, LANDING_CATALOGO_SYNONYMS } from "@shared/support/support-nav-landing-catalogo";
import { LANDING_CONTENIDO_SUBS, LANDING_CONTENIDO_SYNONYMS } from "@shared/support/support-nav-landing-contenido";
import { LANDING_COMERCIO_SUBS, LANDING_COMERCIO_SYNONYMS } from "@shared/support/support-nav-landing-comercio";
import { CAMPANAS_SUBS, CAMPANAS_SYNONYMS } from "@shared/support/support-nav-campanas";
import { DATOS_SUBS, DATOS_SYNONYMS } from "@shared/support/support-nav-datos";
import { GESTION_SUBS, GESTION_SYNONYMS } from "@shared/support/support-nav-gestion";
import { CFG_NEGOCIO_SUBS, CFG_NEGOCIO_SYNONYMS } from "@shared/support/support-nav-config-negocio";
import { CFG_OPERATIVA_SUBS, CFG_OPERATIVA_SYNONYMS } from "@shared/support/support-nav-config-operativa";
import { CFG_EQUIPO_SUBS, CFG_EQUIPO_SYNONYMS } from "@shared/support/support-nav-config-equipo";
import { CFG_MARCA_SUBS, CFG_MARCA_SYNONYMS } from "@shared/support/support-nav-config-marca";
import { CFG_CONECTORES_SUBS, CFG_CONECTORES_SYNONYMS } from "@shared/support/support-nav-config-conectores";

// Ensamblador del mapa de Sophia: se DERIVA del sidebar real (si cambia una ruta, cambia la guía).
// Páginas (NAV_DESTS) + piezas internas por área (NAV_SUBS) + sinónimos. Cada área cura su propio archivo.
export type { NavDest, NavSub } from "@shared/support/support-nav-types";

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

export const NAV_SUBS: NavSub[] = [...PANEL_SUBS, ...AGENTES_SUBS, ...CLIENTES_SUBS, ...ORDERS_SUBS, ...REDES_SUBS, ...VENTAS_SUBS, ...OPERACIONES_SUBS, ...INVENTARIO_SUBS, ...FINANZAS_SUBS, ...CONTABILIDAD_SUBS, ...RRHH_SUBS, ...LANDING_SITIO_SUBS, ...LANDING_CATALOGO_SUBS, ...LANDING_CONTENIDO_SUBS, ...LANDING_COMERCIO_SUBS, ...CAMPANAS_SUBS, ...DATOS_SUBS, ...GESTION_SUBS, ...CFG_NEGOCIO_SUBS, ...CFG_OPERATIVA_SUBS, ...CFG_EQUIPO_SUBS, ...CFG_MARCA_SUBS, ...CFG_CONECTORES_SUBS];

export const NAV_SYNONYMS: Partial<Record<string, string[]>> = { ...BASE_SYNONYMS, ...PANEL_SYNONYMS, ...AGENTES_SYNONYMS, ...CLIENTES_SYNONYMS, ...ORDERS_SYNONYMS, ...REDES_SYNONYMS, ...VENTAS_SYNONYMS, ...OPERACIONES_SYNONYMS, ...INVENTARIO_SYNONYMS, ...FINANZAS_SYNONYMS, ...CONTABILIDAD_SYNONYMS, ...RRHH_SYNONYMS, ...LANDING_SITIO_SYNONYMS, ...LANDING_CATALOGO_SYNONYMS, ...LANDING_CONTENIDO_SYNONYMS, ...LANDING_COMERCIO_SYNONYMS, ...CAMPANAS_SYNONYMS, ...DATOS_SYNONYMS, ...GESTION_SYNONYMS, ...CFG_NEGOCIO_SYNONYMS, ...CFG_OPERATIVA_SYNONYMS, ...CFG_EQUIPO_SYNONYMS, ...CFG_MARCA_SYNONYMS, ...CFG_CONECTORES_SYNONYMS };
