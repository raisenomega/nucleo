import { useI18n } from "@shared/i18n";
import { BackupConnectorCard } from "@connectors/presentation/BackupConnectorCard";

// R3d · Vista "Backup de terceros" (en Gestión → Documentos): respaldo del dato ORIGINAL bajado de cada
// servicio conectado (snapshot crudo, re-descargable). Hoy: QuickBooks. El mapeo a departamentos llega en R3e+.
const SYNC_CONNECTORS: readonly { key: string; name: string }[] = [{ key: "quickbooks", name: "QuickBooks" }];

export function BackupTercerosPanel() {
  const { locale } = useI18n(); const es = locale === "es";
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-secondary/30 p-3 text-xs text-muted-foreground">
        {es
          ? "Respaldo del dato ORIGINAL que bajaste de cada servicio conectado (snapshot crudo, re-descargable). El mapeo a tus departamentos llega en una próxima fase."
          : "A backup of the ORIGINAL data pulled from each connected service (raw snapshot, re-downloadable). Mapping into your departments arrives in a later phase."}
      </div>
      {SYNC_CONNECTORS.map((c) => <BackupConnectorCard key={c.key} connectorKey={c.key} name={c.name} />)}
    </div>
  );
}
