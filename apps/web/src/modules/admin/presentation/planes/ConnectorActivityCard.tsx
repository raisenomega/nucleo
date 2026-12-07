import { Link2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useMyConnectorActivity } from "@admin/application/useMyConnectorActivity.hook";

// Actividad de conectores con datos REALES de connector_sync_session. Badge honesto "Sincronización" — NO
// es facturación de llamadas API (ese metering no existe). Estado por color (bg-*, no border), registros y
// última sync. Estado vacío honesto si el tenant no tiene conectores activos.
const dot = (s: string | null) => s === "done" ? "bg-emerald-500" : s === "error" ? "bg-red-500" : s === "running" ? "bg-amber-500" : "bg-neutral-300";

export function ConnectorActivityCard() {
  const { locale } = useI18n();
  const en = locale === "en";
  const { data, loading } = useMyConnectorActivity();
  const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(en ? "en-US" : "es-PR") : en ? "never" : "nunca");
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <div className="mb-3 flex items-center gap-2 text-neutral-500">
        <Link2 className="h-4 w-4" />
        <p className="text-xs font-bold uppercase tracking-wide">{en ? "Connector activity · sync" : "Actividad de conectores · sincronización"}</p>
      </div>
      {loading ? <div className="flex h-[120px] items-center justify-center text-sm text-neutral-400">…</div>
        : data.length === 0 ? <div className="flex h-[120px] items-center justify-center text-sm text-neutral-400">{en ? "No active connectors yet" : "Aún sin conectores activos"}</div>
        : (
          <ul className="divide-y rounded-xl ring-1 ring-neutral-200">
            {data.map((c) => (
              <li key={c.key} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${dot(c.status)}`} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-neutral-900">{c.name}</p>
                    <p className="truncate text-xs text-neutral-500">{en ? "Last sync" : "Última sync"}: {fmt(c.last_sync)}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold text-neutral-900">{c.records.toLocaleString(en ? "en-US" : "es-PR")}</p>
                  <p className="text-xs text-neutral-400">{en ? "records" : "registros"}</p>
                </div>
              </li>
            ))}
          </ul>)}
    </div>
  );
}
