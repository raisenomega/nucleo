import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { useBackupBrowser } from "@connectors/application/useBackupBrowser.hook";
import { BackupSessionsTable } from "@connectors/presentation/BackupSessionsTable";
import { BackupDepartments } from "@connectors/presentation/BackupDepartments";
import { BackupDocModal } from "@connectors/presentation/BackupDocModal";
import type { QbRecord } from "@connectors/domain/backup-ui";

// R3d · Vista "Backup de terceros" (Gestión → Documentos): respaldo del dato ORIGINAL bajado de cada servicio
// conectado. Drill-down: sesiones (tabla) → departamentos → documento renderizado con procedencia honesta.
// Hoy: QuickBooks (Customer/Invoice/Item). El mapeo del dato REAL a cada departamento es R3e+; aquí es el respaldo.
const KEY = "quickbooks"; const NAME = "QuickBooks";

export function BackupTercerosPanel() {
  const { locale } = useI18n(); const es = locale === "es";
  const browser = useBackupBrowser(KEY);
  const [open, setOpen] = useState(false);
  const [doc, setDoc] = useState<QbRecord | null>(null);
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-secondary/30 p-3 text-xs text-muted-foreground">
        {es
          ? "Respaldo del dato ORIGINAL que bajaste de cada servicio conectado (snapshot crudo, re-descargable). Aquí lo ves agrupado por el departamento al que pertenece, con su procedencia. El mapeo que INSERTA cada registro en su módulo de núcleo (CRM, Cuentas por cobrar, inventario) llega en la próxima fase (R3e)."
          : "A backup of the ORIGINAL data pulled from each connected service (raw snapshot, re-downloadable). Here you see it grouped by the department it belongs to, with its provenance. The mapping that INSERTS each record into its núcleo module (CRM, receivables, inventory) arrives in the next phase (R3e)."}
      </div>
      {open
        ? <BackupDepartments name={NAME} browser={browser} onBack={() => setOpen(false)} onOpenDoc={setDoc} />
        : <BackupSessionsTable name={NAME} browser={browser} onOpen={() => setOpen(true)} />}
      {doc && <BackupDocModal name={NAME} rec={doc} onClose={() => setDoc(null)} />}
    </div>
  );
}
