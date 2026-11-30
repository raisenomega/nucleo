import { useMemo, useState } from "react";
import { Database, Download } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { Pagination } from "@shared/components/Pagination";
import { ENTITY_DEPT, recordLabel, recordDescription, recordDate, type QbRecord } from "@connectors/domain/backup-ui";
import type { BackupBrowser } from "@connectors/application/useBackupBrowser.hook";

// R3d · Documentos del respaldo (tabla tipo archivo): Documento·Descripción·Departamento·Fecha. Chips de filtro por
// departamento + paginación 50/página para encontrar rápido sin escrolear. Header con fecha completa de última sync.
type Row = { r: QbRecord; dept: string; title: string; desc: string; date: string };
const PER = 50;

export function BackupDocsTable({ name, browser, onOpenDoc }: { name: string; browser: BackupBrowser; onOpenDoc: (r: QbRecord) => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const { byEntity, loading, total, download, error, sessions } = browser;
  const [dept, setDept] = useState(""); const [page, setPage] = useState(1);
  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    for (const [e, list] of Object.entries(byEntity)) for (const r of list) out.push({
      r, dept: (es ? ENTITY_DEPT[e]?.dept_es : ENTITY_DEPT[e]?.dept_en) ?? e,
      title: recordLabel(e, r.payload), desc: recordDescription(e, r.payload, es), date: recordDate(r.payload),
    });
    return out.sort((a, b) => a.dept.localeCompare(b.dept) || (Number(a.r.external_id) || 0) - (Number(b.r.external_id) || 0));
  }, [byEntity, es]);
  const depts = useMemo(() => Array.from(new Set(rows.map((x) => x.dept))).sort(), [rows]);
  const filtered = dept ? rows.filter((x) => x.dept === dept) : rows;
  const pageRows = filtered.slice((page - 1) * PER, page * PER);
  const fmt = (d: string) => (d ? new Date(d).toLocaleDateString(locale) : "—");
  const lastSync = sessions[0]?.finished_at;
  const chip = (on: boolean) => `rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/70"}`;
  const pick = (d: string) => { setDept(d); setPage(1); };
  if (loading) return <p className="text-sm text-muted-foreground">{es ? "Cargando…" : "Loading…"}</p>;
  if (error) return <p role="alert" className="text-sm text-destructive">{(es ? "No se pudo leer el respaldo: " : "Could not read backup: ") + error}</p>;
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{es ? "Aún no bajaste data de este servicio. Conectalo en Configuración → Conectores y pulsá Sincronizar." : "No data pulled yet."}</p>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-foreground"><Database className="h-3.5 w-3.5 text-primary" />{es ? "Origen:" : "Source:"} {name} · {total} {es ? "documentos" : "documents"}{lastSync ? ` · ${es ? "Última actualización" : "Last update"}: ${new Date(lastSync).toLocaleString(locale)}` : ""}</span>
        {total > 0 && <button type="button" onClick={download} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground hover:bg-secondary"><Download className="h-3.5 w-3.5" />{es ? "Descargar respaldo" : "Download backup"}</button>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => pick("")} className={chip(dept === "")}>{es ? "Todo" : "All"} ({rows.length})</button>
        {depts.map((d) => <button key={d} type="button" onClick={() => pick(d)} className={chip(dept === d)}>{d} ({rows.filter((x) => x.dept === d).length})</button>)}
      </div>
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
            <th className="px-3 py-2 text-left">{es ? "Documento" : "Document"}</th>
            <th className="px-3 py-2 text-left">{es ? "Descripción" : "Description"}</th>
            <th className="px-3 py-2 text-left">{es ? "Departamento" : "Department"}</th>
            <th className="px-3 py-2 text-right">{es ? "Fecha" : "Date"}</th>
          </tr></thead>
          <tbody>
            {pageRows.map(({ r, dept: d, title, desc, date }) => (
              <tr key={`${r.entity_type}-${r.external_id}`} onClick={() => onOpenDoc(r)} className="cursor-pointer border-t border-border hover:bg-secondary/50">
                <td className="px-3 py-2 font-semibold text-foreground">{title}</td>
                <td className="max-w-xs truncate px-3 py-2 text-muted-foreground">{desc}</td>
                <td className="px-3 py-2"><span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-foreground">{d}</span></td>
                <td className="px-3 py-2 text-right text-xs text-muted-foreground">{fmt(date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination total={filtered.length} page={page} pageSize={PER} onPageChange={setPage} />
    </div>
  );
}
