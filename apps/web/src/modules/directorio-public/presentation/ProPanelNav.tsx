import { BarChart3, Calendar, Megaphone, Receipt, Images, Handshake, type LucideIcon } from "lucide-react";
import type { ProPortalCopy } from "@directorio-public/data/pro-portal.copy";
import type { PanelSection } from "@directorio-public/presentation/ProPanelOutlet";

// DIR-R7 · Los 4 botones debajo de Mi tarjeta. Cada uno renderiza su sección en el outlet de la derecha.
// Clic en el botón activo vuelve a Solicitudes (el estado por defecto del outlet).
export function ProPanelNav({ active, onPick, c }: { active: PanelSection; onPick: (s: PanelSection) => void; c: ProPortalCopy }) {
  const items: { key: PanelSection; label: string; Icon: LucideIcon }[] = [
    { key: "agenda", label: c.navAgenda, Icon: Calendar },
    { key: "oportunidades", label: c.navOportunidades, Icon: Megaphone },
    { key: "facturacion", label: c.navFacturacion, Icon: Receipt },
    { key: "portafolio", label: c.navPortafolio, Icon: Images },
    { key: "analytics", label: c.navAnalytics, Icon: BarChart3 },
    { key: "adjudicados", label: c.navDealRoom, Icon: Handshake },
  ];
  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      {items.map(({ key, label, Icon }) => {
        const on = active === key;
        return (
          <button key={key} type="button" onClick={() => onPick(on ? "solicitudes" : key)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-secondary"}`}>
            <Icon className="h-4 w-4 shrink-0" />{label}
          </button>
        );
      })}
    </div>
  );
}
