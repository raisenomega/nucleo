import {
  SECTIONS, REDES_SECTION, FULFILLMENT_NAV, ACCOUNTING_SECTION, HR_SECTION,
  LANDING_SECTION, CAMPAIGNS_SECTION, ANALYTICS_SECTION, REPORTS_SECTION, MANAGEMENT_SECTION,
  type NavSection,
} from "@shared/components/sidebar.nav";
import { planRevelaNav, type PlanBase } from "@admin/domain/plan-modules";

// Sección activa según la ruta (para abrir el grupo correcto).
export function activeSection(pathname: string, groups: NavSection[]): string {
  const s = groups.find((sec) => sec.items.some((i) => i.to && pathname.startsWith(i.to)));
  return s ? s.title : "";
}

// Ensambla las secciones del tenant y las filtra por plan (LEY "gatea la vista, nunca el dato").
// Gestión (isMgmt: ceo/coo) ve TODAS las secciones por rol: el plan NO le oculta nada.
export function tenantSectionsFor(o: {
  fulfillment: boolean; glEnabled: boolean; landing: boolean; isCeo: boolean; isMgmt: boolean; plan: PlanBase | null;
}): NavSection[] {
  const base: NavSection[] = [REDES_SECTION,
    ...(o.fulfillment ? SECTIONS.map((s) => (s.title === "salesCrm" ? { ...s, items: [...s.items, ...FULFILLMENT_NAV] } : s)) : SECTIONS),
    ...(o.glEnabled ? [ACCOUNTING_SECTION] : []), HR_SECTION,
    ...(o.landing && o.isCeo ? [LANDING_SECTION, CAMPAIGNS_SECTION, ANALYTICS_SECTION] : []),
    REPORTS_SECTION, MANAGEMENT_SECTION];
  return base.filter((s) => o.isMgmt || planRevelaNav(s.title, o.plan));
}
