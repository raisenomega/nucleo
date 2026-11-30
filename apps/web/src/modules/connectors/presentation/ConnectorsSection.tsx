import { useState } from "react";
import { Upload } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useConnectors } from "@connectors/application/useConnectors.hook";
import { ConnectorCard } from "@connectors/presentation/ConnectorCard";
import { ConnectorConfigModal } from "@connectors/presentation/ConnectorConfigModal";
import { MigrationWizard } from "@connectors/presentation/MigrationWizard";

// Sección "Conectores" estilo bento: grilla de 4 cards/fila (logo oficial) + barra de Migración abajo.
// Clic en una card → modal central con su config. Una sola pantalla, sin scroll innecesario.
export function ConnectorsSection() {
  const { locale } = useI18n(); const es = locale === "es";
  const { items } = useConnectors();
  const [sel, setSel] = useState<{ key: string; name: string } | null>(null);
  const [wizard, setWizard] = useState(false);
  const avail = items.filter((c) => c.status !== "soon" && c.key !== "migration");
  const soon = items.filter((c) => c.status === "soon");
  const grid = "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4";
  const head = "font-display text-sm font-bold uppercase tracking-wide text-muted-foreground";
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className={head}>{es ? "Conectores" : "Connectors"}</h3>
        <div className={grid}>{avail.map((c) => <ConnectorCard key={c.key} c={c} onClick={() => setSel({ key: c.key, name: c.name })} />)}</div>
      </section>
      {soon.length > 0 && (
        <section className="space-y-3">
          <h3 className={head}>{es ? "Próximamente" : "Coming soon"}</h3>
          <div className={grid}>{soon.map((c) => <ConnectorCard key={c.key} c={c} />)}</div>
        </section>
      )}
      <button type="button" onClick={() => setWizard(true)}
        className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition hover:border-primary/40 hover:shadow-md">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Upload className="h-5 w-5" /></div>
        <div>
          <div className="font-semibold text-foreground">{es ? "Migración · CSV + IA" : "Migration · CSV + AI"}</div>
          <div className="text-xs text-muted-foreground">{es ? "Importá tu lista de clientes/contactos al CRM en minutos." : "Import your client list to the CRM in minutes."}</div>
        </div>
      </button>
      {sel && <ConnectorConfigModal ckey={sel.key} name={sel.name} onClose={() => setSel(null)} />}
      {wizard && <MigrationWizard onClose={() => setWizard(false)} />}
    </div>
  );
}
