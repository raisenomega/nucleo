import { useCallback, useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { AvDashboard, AvEvent } from "@shared/security/domain/security.types";
import { supabaseAvRepository as avRepo } from "@shared/security/infrastructure/supabase-av.repository";
import { AvEventModal } from "./AvEventModal";
import { SeverityBadge } from "./SeverityBadge";
import { fmtDate } from "./security.fmt";

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-bold text-foreground">{value}</p>
    </div>
  );
}

export function SecurityAntivirusTab() {
  const { t } = useI18n();
  const [d, setD] = useState<AvDashboard | null>(null);
  const [sel, setSel] = useState<AvEvent | null>(null);
  const load = useCallback(() => { void avRepo.getAvEvents().then(setD); }, []);
  useEffect(() => { load(); }, [load]);
  const rows = d?.events ?? [];
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground"><ShieldAlert className="h-4 w-4" /> {t("secSubtitle")}</div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label={t("secAvQuarantined")} value={String(d?.quarantined ?? 0)} />
        <Tile label={t("secAvDeferred")} value={String(d?.deferred ?? 0)} />
        <Tile label={t("secAvOversize")} value={String(d?.oversize ?? 0)} />
        <Tile label={t("secAvBackfill")} value={`${d?.backfillDone ?? 0} / ${d?.backfillTotal ?? 0}`} />
      </div>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full font-body text-sm">
          <thead className="bg-secondary text-xs uppercase text-muted-foreground">
            <tr>
              <th className="p-2 text-left">{t("secScannedAt")}</th>
              <th className="p-2 text-left">{t("secSeverity")}</th>
              <th className="p-2 text-left">{t("secReason")}</th>
              <th className="p-2 text-left">{t("secAvBucket")}</th>
              <th className="p-2 text-left">{t("secAvFile")}</th>
              <th className="p-2 text-left">{t("secTenant")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id} onClick={() => setSel(e)} className="cursor-pointer border-t border-border hover:bg-secondary">
                <td className="whitespace-nowrap p-2 text-xs">{fmtDate(e.createdAt)}</td>
                <td className="p-2"><SeverityBadge level={e.severity} /></td>
                <td className="p-2">{e.reason ?? "—"}</td>
                <td className="p-2 text-muted-foreground">{e.bucket ?? "—"}</td>
                <td className="p-2">{e.path ?? "—"}</td>
                <td className="p-2">{e.tenantName ?? "—"}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-3 text-center text-sm text-muted-foreground">{t("secAvNoEvents")}</td></tr>}
          </tbody>
        </table>
      </div>
      {sel && <AvEventModal e={sel} repo={avRepo} onClose={() => setSel(null)} onChange={load} />}
    </div>
  );
}
