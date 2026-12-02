import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { useBackupBrowser } from "@connectors/application/useBackupBrowser.hook";
import { BackupDocsTable } from "@connectors/presentation/BackupDocsTable";
import { BackupDocModal } from "@connectors/presentation/BackupDocModal";
import type { QbRecord } from "@connectors/domain/backup-ui";

// R3d · Vista "Backup de terceros" (Gestión → Documentos): conectores como PESTAÑAS (estilo Configuración). Hoy solo
// QuickBooks baja data; el resto se muestra como pestaña honesta "aún no disponible". Dentro de la pestaña: los
// documentos del respaldo por departamento (tabla tipo archivo) → clic en fila → documento renderizado con procedencia.
export const BACKUP_TABS = [
  { key: "agents", name: "Agentes", live: true },
  { key: "quickbooks", name: "QuickBooks", live: true },
  { key: "zoho", name: "Zoho", live: true },
  { key: "google_workspace", name: "Google", live: true },
  { key: "odoo", name: "Odoo", live: false },
  { key: "xero", name: "Xero", live: false },
] as const;

export function BackupTercerosPanel() {
  const { locale } = useI18n(); const es = locale === "es";
  const [active, setActive] = useState<string>("quickbooks");
  const browser = useBackupBrowser(active);
  const [doc, setDoc] = useState<QbRecord | null>(null);
  const tab = BACKUP_TABS.find((x) => x.key === active);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 border-b border-border">
        {BACKUP_TABS.map((x) => (
          <button key={x.key} type="button" onClick={() => setActive(x.key)}
            className={`px-4 py-2 text-sm font-bold ${active === x.key ? "border-b-2 border-foreground text-foreground" : "text-muted-foreground"}`}>{x.name}</button>
        ))}
      </div>
      {tab?.live
        ? <BackupDocsTable name={tab.name} browser={browser} onOpenDoc={setDoc} />
        : <p className="text-sm text-muted-foreground">{es ? `${tab?.name}: aún no disponible. Se activa en una próxima fase; el motor de respaldo es el mismo que el de QuickBooks.` : `${tab?.name}: not available yet. It uses the same backup engine as QuickBooks.`}</p>}
      {doc && <BackupDocModal name={tab?.name ?? ""} rec={doc} onClose={() => setDoc(null)} />}
    </div>
  );
}
