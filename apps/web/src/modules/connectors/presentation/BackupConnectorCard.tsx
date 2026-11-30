import { Download, Database } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useConnectorBackup } from "@connectors/application/useConnectorBackup.hook";

// Etiqueta bilingüe de cada entidad de QuickBooks (el núcleo no usa claves i18n en conectores: inline es/en).
const ENTITY_LABEL: Record<string, { es: string; en: string }> = {
  Customer: { es: "clientes", en: "customers" }, Invoice: { es: "facturas", en: "invoices" },
  Item: { es: "ítems", en: "items" }, Vendor: { es: "proveedores", en: "vendors" },
  Bill: { es: "ctas. x pagar", en: "bills" }, Payment: { es: "pagos", en: "payments" }, Account: { es: "cuentas", en: "accounts" },
};

export function BackupConnectorCard({ connectorKey, name }: { connectorKey: string; name: string }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { sessions, loading, exporting, exportBackup } = useConnectorBackup(connectorKey);
  const latest = sessions[0]; const counts = latest?.counts ?? {};
  const label = (k: string) => (es ? ENTITY_LABEL[k]?.es : ENTITY_LABEL[k]?.en) ?? k;
  const fmt = (d?: string | null) => (d ? new Date(d).toLocaleString(locale) : "—");
  const state = (s?: string) => (s === "error" ? ` · ⚠️ ${latest?.error ?? "error"}` : s === "running" ? ` · ${es ? "en curso…" : "running…"}` : "");
  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2"><Database className="h-4 w-4 text-primary" /><span className="font-semibold text-foreground">{name}</span></div>
        {sessions.length > 0 && <button type="button" disabled={exporting} onClick={() => void exportBackup()}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary disabled:opacity-50">
          <Download className="h-3.5 w-3.5" /> {exporting ? (es ? "Generando…" : "Generating…") : (es ? "Descargar respaldo" : "Download backup")}</button>}
      </div>
      {loading ? <p className="mt-2 text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>
        : sessions.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">{es ? "Aún no bajaste data. Conectá este servicio en Configuración → Conectores y pulsá Sincronizar." : "No data pulled yet. Connect it under Settings → Connectors and press Sync."}</p>
        : (<>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(counts).map(([k, v]) => <span key={k} className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-foreground">{v} {label(k)}</span>)}
              {Object.keys(counts).length === 0 && <span className="text-xs text-muted-foreground">{es ? "sin registros" : "no records"}</span>}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{es ? "Última sync:" : "Last sync:"} {fmt(latest?.finished_at ?? latest?.started_at)}{state(latest?.status)}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{es ? "Mapeados a departamentos: pendiente (R3e)." : "Mapped to departments: pending (R3e)."}</p>
          </>)}
    </div>
  );
}
