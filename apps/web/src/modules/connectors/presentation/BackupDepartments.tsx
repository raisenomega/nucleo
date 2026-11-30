import { ArrowLeft, Database } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ENTITY_DEPT, recordLabel, type QbRecord } from "@connectors/domain/backup-ui";
import type { BackupBrowser } from "@connectors/application/useBackupBrowser.hook";

// R3d · Nivel 2 — sub-secciones por departamento: cada entidad del respaldo (clientes/facturas/ítems…) se muestra
// con su departamento de núcleo y la lista de documentos descargables. Clic en un renglón → render del documento.
export function BackupDepartments({ name, browser, onBack, onOpenDoc }: {
  name: string; browser: BackupBrowser; onBack: () => void; onOpenDoc: (r: QbRecord) => void;
}) {
  const { locale } = useI18n(); const es = locale === "es";
  const entities = Object.keys(browser.byEntity).sort();
  const dept = (e: string) => (es ? ENTITY_DEPT[e]?.dept_es : ENTITY_DEPT[e]?.dept_en) ?? e;
  const title = (e: string) => (es ? ENTITY_DEPT[e]?.es : ENTITY_DEPT[e]?.en) ?? e;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />{es ? "Volver a respaldos" : "Back to backups"}</button>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-foreground">
          <Database className="h-3.5 w-3.5 text-primary" />{es ? "Origen:" : "Source:"} {name}</span>
      </div>
      {entities.length === 0 && <p className="text-sm text-muted-foreground">{es ? "Sin registros en el respaldo." : "No records in backup."}</p>}
      {entities.map((e) => {
        const list = browser.byEntity[e] ?? [];
        return (
        <section key={e} className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <h3 className="font-semibold text-foreground">{title(e)} <span className="text-xs font-normal text-muted-foreground">· {dept(e)}</span></h3>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-foreground">{list.length}</span>
          </div>
          <ul className="divide-y divide-border">
            {list.slice(0, 100).map((r) => (
              <li key={r.external_id}>
                <button type="button" onClick={() => onOpenDoc(r)} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-secondary/50">
                  <span className="text-foreground">{recordLabel(e, r.payload)}</span>
                  <span className="text-xs text-muted-foreground">{es ? "ver documento →" : "view document →"}</span>
                </button>
              </li>
            ))}
          </ul>
          {list.length > 100 && <p className="px-3 py-2 text-xs text-muted-foreground">{es ? `Mostrando 100 de ${list.length}. Descargá el respaldo para el total.` : `Showing 100 of ${list.length}.`}</p>}
        </section>
      );})}
    </div>
  );
}
