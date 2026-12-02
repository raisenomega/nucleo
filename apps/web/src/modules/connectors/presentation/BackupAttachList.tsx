import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { Pagination } from "@shared/components/Pagination";
import { BACKUP_TABS } from "@connectors/presentation/BackupTercerosPanel";
import { useBackupBrowser } from "@connectors/application/useBackupBrowser.hook";
import { recordLabel, recordDescription, recordDate, type QbRecord } from "@connectors/domain/backup-ui";
import { attachFromBlob } from "@connectors/application/attach.helpers";
import type { Attach } from "@connectors/application/useMailboxInbox.hook";

// Modo "Backup" del picker: respaldo de terceros (QuickBooks/Zoho/Google…, y los que nazcan después). Sub-chips por
// conector; cada documento del respaldo se adjunta como su JSON original (el dato crudo tal cual lo entregó el servicio).
export function BackupAttachList({ onPick }: { onPick: (a: Attach) => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const [key, setKey] = useState<string>(BACKUP_TABS[0].key);
  const b = useBackupBrowser(key);
  const [busy, setBusy] = useState(false); const [page, setPage] = useState(1);
  const rows: QbRecord[] = Object.values(b.byEntity).flat();
  const paged = rows.slice((page - 1) * 12, page * 12);
  const attach = async (r: QbRecord) => {
    setBusy(true);
    try {
      const name = recordLabel(r.entity_type, r.payload).replace(/[^a-zA-Z0-9._#-]/g, "_") || r.external_id;
      const blob = new Blob([JSON.stringify(r.payload, null, 2)], { type: "application/json" });
      onPick(await attachFromBlob(blob, `${name}.json`));
    } finally { setBusy(false); }
  };
  const chip = (on: boolean) => `shrink-0 rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`;
  return (
    <>
      <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-border px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {BACKUP_TABS.map((x) => <button key={x.key} type="button" onClick={() => { setKey(x.key); setPage(1); }} className={chip(key === x.key)}>{x.name}</button>)}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {b.loading ? <p className="px-4 py-3 text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>
          : rows.length === 0 ? <p className="px-4 py-3 text-sm text-muted-foreground">{es ? "Sin respaldo en este servicio" : "No backup for this service"}</p>
          : paged.map((r) => (
            <button key={`${r.entity_type}-${r.external_id}`} type="button" disabled={busy} onClick={() => void attach(r)} className="grid w-full grid-cols-[1.4fr_2fr_auto] items-center gap-4 border-b border-border/50 px-4 py-3.5 text-left hover:bg-secondary disabled:opacity-50">
              <span className="truncate text-sm font-semibold text-foreground">{recordLabel(r.entity_type, r.payload)}</span>
              <span className="truncate text-xs text-muted-foreground">{recordDescription(r.entity_type, r.payload, es)}</span>
              <span className="whitespace-nowrap text-xs text-muted-foreground">{recordDate(r.payload) ? new Date(recordDate(r.payload)).toLocaleDateString(locale) : ""}</span>
            </button>
          ))}
      </div>
      <div className="shrink-0 border-t border-border px-4 py-2"><Pagination total={rows.length} page={page} onPageChange={setPage} /></div>
    </>
  );
}
