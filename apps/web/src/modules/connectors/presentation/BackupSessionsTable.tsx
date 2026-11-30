import { Database, Download } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { BackupBrowser } from "@connectors/application/useBackupBrowser.hook";

// R3d · Nivel 1 — tabla de sesiones de sync (estilo "Equipo"): cada fila = una sincronización, la 1ª columna es el
// conector (QuickBooks + badge honesto). "Ver documentos" entra a los departamentos; "Descargar" baja el respaldo.
export function BackupSessionsTable({ name, browser, onOpen }: { name: string; browser: BackupBrowser; onOpen: () => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { sessions, loading, total, download } = browser;
  const fmt = (d?: string | null) => (d ? new Date(d).toLocaleString(locale) : "—");
  const sum = (c: Record<string, number>) => Object.values(c ?? {}).reduce((a, v) => a + v, 0);
  const label = (s: string) => (s === "error" ? (es ? "Error" : "Error") : s === "running" ? (es ? "En curso" : "Running") : (es ? "Completado" : "Done"));
  const color = (s: string) => (s === "error" ? "text-destructive" : s === "running" ? "text-amber-600" : "text-green-600");
  const badge = <span className="inline-flex items-center gap-1.5 font-semibold text-foreground"><Database className="h-4 w-4 text-primary" />{name}</span>;
  if (loading) return <p className="text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>;
  if (sessions.length === 0) return <p className="text-sm text-muted-foreground">{es ? "Aún no bajaste data. Conectá el servicio en Configuración → Conectores y pulsá Sincronizar." : "No data yet. Connect it under Settings → Connectors and press Sync."}</p>;
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
          <th className="px-3 py-2 text-left">{es ? "Conector" : "Connector"}</th>
          <th className="px-3 py-2 text-left">{es ? "Sincronización" : "Sync"}</th>
          <th className="px-3 py-2 text-left">{es ? "Estado" : "Status"}</th>
          <th className="px-3 py-2 text-center">{es ? "Registros" : "Records"}</th>
          <th className="px-3 py-2 text-right">{es ? "Acciones" : "Actions"}</th>
        </tr></thead>
        <tbody>
          {sessions.map((s) => (
            <tr key={s.id} className="border-t border-border">
              <td className="px-3 py-2">{badge}</td>
              <td className="px-3 py-2">{fmt(s.finished_at ?? s.started_at)}</td>
              <td className={`px-3 py-2 font-bold ${color(s.status)}`}>{label(s.status)}</td>
              <td className="px-3 py-2 text-center">{sum(s.counts)}</td>
              <td className="px-3 py-2"><div className="flex justify-end gap-3 text-xs font-bold">
                <button type="button" onClick={onOpen} className="text-primary hover:underline">{es ? "Ver documentos" : "View documents"}</button>
                {total > 0 && <button type="button" onClick={download} className="inline-flex items-center gap-1 text-foreground hover:underline"><Download className="h-3.5 w-3.5" />{es ? "Descargar" : "Download"}</button>}
              </div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
