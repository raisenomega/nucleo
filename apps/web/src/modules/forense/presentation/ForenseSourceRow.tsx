import { useI18n } from "@shared/i18n";
import { CATEGORY_ES } from "@connectors/domain/connector.types";
import type { Source } from "@forense/presentation/forense-sources";

// FF-8a · Una fila del panel de Fuentes: dot de estado + nombre + categoría + estado/antigüedad del sync.
export function ForenseSourceRow({ s }: { s: Source }) {
  const { t } = useI18n();
  const dot = s.connected ? "bg-emerald-500" : s.needs_reauth ? "bg-amber-500" : "bg-slate-300";
  const status = s.connected ? t("forenseSrcConnected") : s.needs_reauth ? t("forenseSrcReauth") : t("forenseSrcOff");
  const synced = s.connected && s.syncedAt ? `${t("forenseSrcSynced")}: ${new Date(s.syncedAt).toLocaleDateString()}` : "";
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3">
      <div className="flex items-center gap-3">
        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        <div>
          <div className="text-sm font-bold text-foreground">{s.name}</div>
          <div className="text-xs text-muted-foreground">{CATEGORY_ES[s.category] ?? s.category}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-xs font-bold text-foreground">{status}</div>
        {synced && <div className="text-xs text-muted-foreground">{synced}</div>}
      </div>
    </div>
  );
}
