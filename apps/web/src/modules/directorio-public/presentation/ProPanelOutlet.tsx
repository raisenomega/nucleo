import { ProInbox } from "@directorio-public/presentation/ProInbox";
import { ProDeals } from "@directorio-public/presentation/ProDeals";
import { ProOpportunities } from "@directorio-public/presentation/ProOpportunities";
import { ProAgenda } from "@directorio-public/presentation/ProAgenda";
import { ProAnalyticsPro } from "@directorio-public/presentation/ProAnalyticsPro";
import { ProPortfolio } from "@directorio-public/presentation/ProPortfolio";
import { ProBilling } from "@directorio-public/presentation/ProBilling";
import type { RoomLang } from "@directorio-public/data/directorio-room.copy";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";

// DIR-R7/R8 · Outlet de renderizado del panel del pro: la derecha fija del dashboard. "solicitudes" = inbox real,
// "adjudicados" = deals reales. DIR-R29 "agenda" = disponibilidad · DIR-R30 "analytics" real; facturación stub (DIR-5).
export type PanelSection = "solicitudes" | "propuestas" | "adjudicados" | "agenda" | "oportunidades" | "facturacion" | "portafolio" | "analytics";
const PROPOSED = ["proposed"] as const;

export function panelLabel(section: PanelSection, c: ProPortalCopy): string {
  switch (section) {
    case "solicitudes": return c.navRequests;
    case "propuestas": return c.dashProposed;
    case "adjudicados": return c.navDealRoom;
    case "agenda": return c.navAgenda;
    case "oportunidades": return c.navOportunidades;
    case "facturacion": return c.navFacturacion;
    case "portafolio": return c.navPortafolio;
    case "analytics": return c.navAnalytics;
  }
}

export function ProPanelOutlet({ section, lang, c }: { section: PanelSection; lang: RoomLang; c: ProPortalCopy }) {
  if (section === "solicitudes") return <ProInbox c={c} embedded />;
  if (section === "propuestas") return <ProInbox c={c} embedded only={PROPOSED} emptyText={c.propEmpty} />;
  if (section === "adjudicados") return <ProDeals lang={lang} embedded />;
  if (section === "oportunidades") return <ProOpportunities c={c} />;
  if (section === "agenda") return <ProAgenda lang={lang} />;
  if (section === "portafolio") return <ProPortfolio lang={lang} />;
  if (section === "facturacion") return <ProBilling c={c} />;
  if (section === "analytics") return <ProAnalyticsPro lang={lang} />;
  return (
    <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
      <p className="text-sm font-bold text-foreground">{panelLabel(section, c)}</p>
      <p className="mt-1 text-sm text-muted-foreground">{c.soon}</p>
    </div>
  );
}
