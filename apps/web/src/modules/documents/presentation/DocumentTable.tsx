import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { Pagination } from "@shared/components/Pagination";
import { DOC_CAT_KEY } from "@documents/presentation/doc-ui";
import type { Doc } from "@documents/domain/document.types";

// Tabla de documentos de núcleo con el MISMO estilo Google que Backup/Agentes: Documento·Descripción·Departamento·
// Fecha, overflow-x-auto + paginación 12. Departamento = categoría (badge). Conserva el ⚠ de vencimiento próximo.
const soon = (d: Doc) => {
  if (d.status !== "active" || !d.expirationDate) return false;
  return (new Date(d.expirationDate).getTime() - Date.now()) / 86400000 <= d.reminderDays;
};

export function DocumentTable({ rows, onView }: { rows: readonly Doc[]; onView: (id: string) => void }) {
  const { t, locale } = useI18n(); const es = locale === "es";
  const [page, setPage] = useState(1);
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{t("noRecords")}</p>;
  const visible = rows.slice((page - 1) * 12, page * 12);
  const fmt = (s: string | null) => (s ? new Date(s).toLocaleDateString(locale) : "—");
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
            <th className="px-3 py-2 text-left">{es ? "Documento" : "Document"}</th>
            <th className="px-3 py-2 text-left">{es ? "Descripción" : "Description"}</th>
            <th className="px-3 py-2 text-left">{es ? "Departamento" : "Department"}</th>
            <th className="px-3 py-2 text-right">{es ? "Fecha" : "Date"}</th>
          </tr></thead>
          <tbody>
            {visible.map((d) => (
              <tr key={d.id} onClick={() => onView(d.id)} className="cursor-pointer border-t border-border hover:bg-secondary/50">
                <td className="px-3 py-2 font-semibold text-foreground">{d.title}</td>
                <td className="max-w-xs truncate px-3 py-2 text-muted-foreground">{d.description || "—"}</td>
                <td className="px-3 py-2"><span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-foreground">{t(DOC_CAT_KEY[d.category])}</span></td>
                <td className="whitespace-nowrap px-3 py-2 text-right text-xs text-muted-foreground">
                  {soon(d) && <span title={t("expiringSoon")} className="text-amber-600"><AlertTriangle className="mr-1 inline h-4 w-4" /></span>}{fmt(d.effectiveDate || d.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination total={rows.length} page={page} onPageChange={setPage} />
    </div>
  );
}
