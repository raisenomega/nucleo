import { ProInbox } from "@directorio-public/presentation/ProInbox";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R7 · Outlet de renderizado del panel del pro: la derecha fija del dashboard. "solicitudes" = inbox real;
// las secciones nuevas (agenda/oportunidades/facturación/analytics) muestran stub hasta su rebanada (DIR-5/6).
export type PanelSection = "solicitudes" | "agenda" | "oportunidades" | "facturacion" | "analytics";

export function panelLabel(section: PanelSection, c: ProPortalCopy): string {
  switch (section) {
    case "solicitudes": return c.navRequests;
    case "agenda": return c.navAgenda;
    case "oportunidades": return c.navOportunidades;
    case "facturacion": return c.navFacturacion;
    case "analytics": return c.navAnalytics;
  }
}

export function ProPanelOutlet({ section, c }: { section: PanelSection; c: ProPortalCopy }) {
  if (section === "solicitudes") return <ProInbox c={c} embedded />;
  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
      <p className="text-sm font-bold text-foreground">{panelLabel(section, c)}</p>
      <p className="mt-1 text-sm text-muted-foreground">{c.soon}</p>
    </div>
  );
}
