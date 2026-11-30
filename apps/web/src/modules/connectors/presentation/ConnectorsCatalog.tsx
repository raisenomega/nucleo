import { Boxes } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useConnectors } from "@connectors/application/useConnectors.hook";
import { CATEGORY_ES } from "@connectors/domain/connector.types";

// Grid de conectores que aún NO están construidos (status != built). Los construidos (Stripe, Agentes IA)
// se muestran arriba como sus propios paneles. Lee el catálogo real (connector_catalog) vía RPC.
export function ConnectorsCatalog() {
  const { locale } = useI18n();
  const es = locale === "es";
  const { items, loading } = useConnectors();
  const soon = items.filter((c) => c.status !== "built");
  if (loading || soon.length === 0) return null;
  return (
    <section className="space-y-3">
      <div>
        <h3 className="font-display text-base font-bold text-foreground">{es ? "Más conectores" : "More connectors"}</h3>
        <p className="text-sm text-muted-foreground">{es ? "Próximamente — migración, sync contable y factura electrónica." : "Coming soon — migration, accounting sync and e-invoicing."}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {soon.map((c) => (
          <div key={c.key} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 opacity-70">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary text-muted-foreground"><Boxes className="h-5 w-5" /></div>
            <div className="min-w-0">
              <div className="truncate font-semibold text-foreground">{c.name}</div>
              <div className="text-xs text-muted-foreground">{es ? (CATEGORY_ES[c.category] ?? c.category) : c.category} · {es ? "próximamente" : "soon"}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
