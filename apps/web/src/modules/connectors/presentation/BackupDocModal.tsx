import { X, Database } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { ScreenModal } from "@shared/components/ScreenModal";
import { ENTITY_DEPT, recordLabel, recordFields, recordDate, type QbRecord } from "@connectors/domain/backup-ui";

// R3d · Nivel 3 — documento renderizado: campos clave + JSON crudo completo, con badge/logo HONESTO de procedencia
// (icono + "Origen: QuickBooks" + ID externo). Deja claro que el dato ya vive, mapeado, en su departamento.
export function BackupDocModal({ name, rec, onClose }: { name: string; rec: QbRecord; onClose: () => void }) {
  const { locale } = useI18n(); const es = locale === "es";
  const e = rec.entity_type;
  const title = (es ? ENTITY_DEPT[e]?.es : ENTITY_DEPT[e]?.en) ?? e;
  const dept = (es ? ENTITY_DEPT[e]?.dept_es : ENTITY_DEPT[e]?.dept_en) ?? e;
  const date = recordDate(rec.payload);
  const fields = recordFields(e, rec.payload, es).filter(([, v]) => v);
  return (
    <ScreenModal onClose={onClose}>
      <div className="flex items-start justify-between border-b border-border p-4">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">{title} · {recordLabel(e, rec.payload)}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{dept}{date ? ` · ${new Date(date).toLocaleDateString(locale)}` : ""}</p>
          <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-foreground">
            <Database className="h-3 w-3 text-primary" />{es ? "Origen:" : "Source:"} {name} · ID {rec.external_id}</span>
        </div>
        <button type="button" onClick={onClose} aria-label={es ? "Cerrar" : "Close"}><X className="h-6 w-6" /></button>
      </div>
      <div className="space-y-4 p-4">
        {fields.length > 0 && (
          <dl className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            {fields.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-border/50 py-1 text-sm">
                <dt className="text-muted-foreground">{k}</dt><dd className="text-right font-semibold text-foreground">{v}</dd>
              </div>
            ))}
          </dl>)}
        <details className="rounded-lg border border-border">
          <summary className="cursor-pointer px-3 py-2 text-xs font-bold text-muted-foreground">{es ? "Ver documento original (JSON crudo de QuickBooks)" : "View original document (raw QuickBooks JSON)"}</summary>
          <pre className="max-h-80 overflow-auto px-3 py-2 text-[11px] text-foreground">{JSON.stringify(rec.payload, null, 2)}</pre>
        </details>
        <p className="text-[11px] text-muted-foreground">{es ? "Este es el respaldo original tal cual lo entregó QuickBooks, bajo el departamento al que pertenece. El mapeo que lo inserta en ese módulo de núcleo llega en R3e." : "This is the original backup exactly as QuickBooks returned it, under the department it belongs to. The mapping that inserts it into that núcleo module arrives in R3e."}</p>
      </div>
    </ScreenModal>
  );
}
