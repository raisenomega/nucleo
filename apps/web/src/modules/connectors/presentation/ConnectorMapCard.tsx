import { useI18n } from "@shared/i18n";
import { useConnectorMap } from "@connectors/application/useConnectorMap.hook";

// R3e · Repartir el respaldo a los departamentos de núcleo (Customer→CRM clientes, Item→Inventario, Invoice→CxC),
// idempotente y con sello de procedencia (connector_record_map). El dato REAL pasa a vivir en su módulo.
const LBL: Record<string, { es: string; en: string }> = {
  Customer: { es: "clientes", en: "customers" }, Item: { es: "ítems", en: "items" }, Invoice: { es: "facturas", en: "invoices" },
};

export function ConnectorMapCard({ connectorKey }: { connectorKey: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { summary, mapping, msg, run } = useConnectorMap(connectorKey);
  const label = (k: string) => (es ? LBL[k]?.es : LBL[k]?.en) ?? k;
  const mapped = Object.entries(summary).map(([k, v]) => `${v} ${label(k)}`).join(" · ");
  return (
    <div className="rounded-lg border border-border p-3">
      <p className="text-sm font-semibold text-foreground">{es ? "Repartir a mis departamentos" : "Distribute to my departments"}</p>
      <p className="mt-1 text-xs text-muted-foreground">{es ? "Inserta el dato real en CRM (clientes), Inventario (ítems) y Cuentas por cobrar (facturas), con sello de procedencia. Idempotente." : "Inserts the real data into CRM, Inventory and Receivables, with provenance. Idempotent."}</p>
      {mapped && <p className="mt-2 text-xs text-muted-foreground">{es ? "Ya repartidos:" : "Already distributed:"} {mapped}</p>}
      {msg && <p role="alert" className="mt-1 text-xs font-bold text-green-600">{es ? "Repartido:" : "Done:"} {msg}</p>}
      <button type="button" disabled={mapping} onClick={() => void run()} aria-busy={mapping}
        className="mt-2 rounded-lg border border-border px-4 py-2 text-sm font-bold text-foreground hover:bg-secondary disabled:opacity-50">{mapping ? (es ? "Repartiendo…" : "Distributing…") : (es ? "Repartir a departamentos" : "Distribute to departments")}</button>
    </div>
  );
}
