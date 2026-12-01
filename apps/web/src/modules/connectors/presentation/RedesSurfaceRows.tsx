import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { QbRecord } from "@connectors/domain/backup-ui";
import { recordLabel, recordDescription, recordFields } from "@connectors/domain/backup-ui";

const PER = 15; // filas por página

// Bandeja/listado de una superficie: filas paginadas (15) y expandibles. Reusa el render honesto de backup-ui.
export function RedesSurfaceRows({ entity, records, loading, error }: { entity: string; records: QbRecord[]; loading: boolean; error: string }) {
  const { t, locale } = useI18n();
  const es = locale === "es";
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string>("");
  const pages = Math.max(1, Math.ceil(records.length / PER));
  const slice = useMemo(() => records.slice(page * PER, page * PER + PER), [records, page]);
  if (loading) return <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">…</p>;
  if (error) return <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">{t("redesDetailCeo")}</p>;
  if (!records.length) return <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">—</p>;
  return (
    <div className="rounded-xl border border-border bg-card">
      <ul className="divide-y divide-border">
        {slice.map((r) => (
          <li key={r.external_id}>
            <button type="button" onClick={() => setOpen(open === r.external_id ? "" : r.external_id)} className="flex w-full items-center gap-2 p-3 text-left hover:bg-secondary">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{recordLabel(entity, r.payload)}</p>
                <p className="truncate text-xs text-muted-foreground">{recordDescription(entity, r.payload, es)}</p>
              </div>
              <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition ${open === r.external_id ? "rotate-180" : ""}`} />
            </button>
            {open === r.external_id && (
              <dl className="space-y-1 border-t border-border bg-background/40 p-3 text-xs">
                {recordFields(entity, r.payload, es).map(([k, v]) => (
                  <div key={k} className="flex gap-2"><dt className="w-24 shrink-0 text-muted-foreground">{k}</dt><dd className="min-w-0 flex-1 break-words text-foreground">{v}</dd></div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="flex items-center justify-between gap-2 border-t border-border p-2 text-sm">
          <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-lg bg-secondary px-3 py-1.5 font-bold disabled:opacity-50">{t("prev")}</button>
          <span className="text-muted-foreground">{page + 1} / {pages}</span>
          <button type="button" disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className="rounded-lg bg-secondary px-3 py-1.5 font-bold disabled:opacity-50">{t("next")}</button>
        </div>
      )}
    </div>
  );
}
